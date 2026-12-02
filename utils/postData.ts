import { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { CommentView, PostDetail, PostImageView, PostListItem, ProfileSummary } from "./postTypes";

const SIGNED_URL_SECONDS = 60 * 60;

export interface TimelineOptions {
  client?: SupabaseClient;
  limit: number;
  offset: number;
  userId?: string;
}

export interface DetailOptions {
  client?: SupabaseClient;
  userId?: string;
}

interface RawProfile {
  id: string;
  username: string;
  display_name?: string | null;
  avatar_url?: string | null;
}

interface RawImage {
  id: string;
  storage_path: string;
  width?: number | null;
  height?: number | null;
  sort_order: number;
}

interface RawComment {
  id: string;
  post_id: string;
  body: string;
  created_at: string;
  updated_at: string;
  profiles?: RawProfile | RawProfile[] | null;
  author_id: string;
}

interface RawPost {
  id: string;
  author_id: string;
  caption?: string | null;
  created_at: string;
  profiles?: RawProfile | RawProfile[] | null;
  post_images?: RawImage[] | null;
}

function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

function mapProfile(profile: RawProfile | null, fallbackId: string): ProfileSummary {
  return {
    id: profile?.id ?? fallbackId,
    username: profile?.username ?? "알 수 없는 사용자",
    displayName: profile?.display_name ?? null,
    avatarUrl: profile?.avatar_url ?? null,
  };
}

export function mapPostRow(
  row: RawPost,
  counts: { likeCount: number; commentCount: number },
): PostListItem {
  const images: PostImageView[] = (row.post_images ?? [])
    .map((image) => ({
      id: image.id,
      storagePath: image.storage_path,
      signedUrl: null,
      width: image.width ?? null,
      height: image.height ?? null,
      sortOrder: image.sort_order,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    id: row.id,
    author: mapProfile(one(row.profiles), row.author_id),
    caption: row.caption ?? null,
    images,
    createdAt: row.created_at,
    likeCount: counts.likeCount,
    commentCount: counts.commentCount,
  };
}

export async function createSignedImageUrls(
  images: PostImageView[],
  client: SupabaseClient = supabase,
): Promise<PostImageView[]> {
  return Promise.all(
    images.map(async (image) => {
      const result = await client.storage.from("post-images").createSignedUrl(image.storagePath, SIGNED_URL_SECONDS);
      return { ...image, signedUrl: result.error ? null : result.data?.signedUrl ?? null };
    }),
  );
}

async function countRows(client: SupabaseClient, table: "post_likes" | "comments", postIds: string[]) {
  if (postIds.length === 0) return new Map<string, number>();
  const result = await client.from(table).select("post_id").in("post_id", postIds);
  if (result.error) throw new Error("게시글 정보를 불러오지 못했습니다.");
  const counts = new Map<string, number>();
  for (const row of (result.data ?? []) as Array<{ post_id: string }>) {
    counts.set(row.post_id, (counts.get(row.post_id) ?? 0) + 1);
  }
  return counts;
}

async function loadPosts(options: TimelineOptions, onlyPostId?: string): Promise<PostListItem[]> {
  const client = options.client ?? supabase;
  let query = client
    .from("posts")
    .select("id, author_id, caption, created_at, profiles!posts_author_id_fkey(id, username, display_name, avatar_url), post_images(id, storage_path, width, height, sort_order)")
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  if (onlyPostId) query = query.eq("id", onlyPostId);
  else query = query.range(options.offset, options.offset + options.limit - 1);
  const result = await query;
  if (result.error) throw new Error("게시글을 불러오지 못했습니다. 다시 시도해주세요.");
  const rows = (result.data ?? []) as RawPost[];
  const ids = rows.map((row) => row.id);
  const [likes, comments] = await Promise.all([
    countRows(client, "post_likes", ids),
    countRows(client, "comments", ids),
  ]);
  const posts = await Promise.all(
    rows.map(async (row) => {
      const post = mapPostRow(row, { likeCount: likes.get(row.id) ?? 0, commentCount: comments.get(row.id) ?? 0 });
      return { ...post, images: await createSignedImageUrls(post.images, client) };
    }),
  );
  return posts;
}

export function fetchTimelinePage(options: TimelineOptions): Promise<PostListItem[]> {
  return loadPosts(options);
}

export async function fetchPostDetail(postId: string, options: DetailOptions = {}): Promise<PostDetail | null> {
  if (!postId) return null;
  const posts = await loadPosts({ ...options, limit: 1, offset: 0 }, postId);
  const post = posts[0];
  if (!post) return null;
  const client = options.client ?? supabase;
  const commentsResult = await client
    .from("comments")
    .select("id, post_id, author_id, body, created_at, updated_at, profiles!comments_author_id_fkey(id, username, display_name, avatar_url)")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (commentsResult.error) throw new Error("댓글을 불러오지 못했습니다. 다시 시도해주세요.");
  const commentViews: CommentView[] = ((commentsResult.data ?? []) as RawComment[]).map((comment) => ({
    id: comment.id,
    postId: comment.post_id,
    author: mapProfile(one(comment.profiles), comment.author_id),
    body: comment.body,
    createdAt: comment.created_at,
    updatedAt: comment.updated_at,
    isMine: comment.author_id === options.userId,
  }));
  let isLiked = false;
  if (options.userId) {
    const likeResult = await client.from("post_likes").select("post_id").eq("post_id", postId).eq("user_id", options.userId).maybeSingle();
    if (likeResult.error) throw new Error("좋아요 정보를 불러오지 못했습니다. 다시 시도해주세요.");
    isLiked = Boolean(likeResult.data);
  }
  return { ...post, comments: commentViews, isLiked };
}
