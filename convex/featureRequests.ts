import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import { Doc, Id } from './_generated/dataModel';

export const submitFeatureRequest = mutation({
  args: {
    description: v.string(),
  },
  handler: async (ctx, args): Promise<Id<'featureRequests'>> => {
    const identity = await ctx.auth.getUserIdentity();
    
    let userId: Id<'users'> | undefined = undefined;
    if (identity) {
      const user = await ctx.db
        .query('users')
        .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
        .unique();
      userId = user?._id;
    }

    return await ctx.db.insert('featureRequests', {
      userId,
      description: args.description,
      submittedAt: Date.now(),
      upvotes: 0,
      upvotedBy: [],
    });
  },
});

export const getFeatureRequests = query({
  args: {},
  handler: async (ctx): Promise<Doc<'featureRequests'>[]> => {
    return await ctx.db
      .query('featureRequests')
      .withIndex('by_upvotes')
      .order('desc')
      .collect();
  },
});

export const upvoteFeatureRequest = mutation({
  args: { requestId: v.id('featureRequests') },
  handler: async (ctx, args): Promise<void> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Must be signed in to upvote');

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user) throw new Error('User not found');

    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error('Request not found');

    // Check if already upvoted
    if (request.upvotedBy.includes(user._id)) {
      // Remove upvote
      await ctx.db.patch(args.requestId, {
        upvotes: request.upvotes - 1,
        upvotedBy: request.upvotedBy.filter((id: Id<'users'>) => id !== user._id),
      });
    } else {
      // Add upvote
      await ctx.db.patch(args.requestId, {
        upvotes: request.upvotes + 1,
        upvotedBy: [...request.upvotedBy, user._id],
      });
    }
  },
});
