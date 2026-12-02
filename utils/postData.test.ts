import { describe, expect, it, vi } from "vitest";
vi.mock("./supabase", () => ({ supabase: {} }));
import { createSignedImageUrls, fetchTimelinePage, mapPostRow } from "./postData";

const rawPost = {
  id: "post-1",
  author_id: "user-1",
  caption: "hello",
  created_at: "2026-12-02T00:00:00.000Z",
  profiles: { id: "user-1", username: "alice", display_name: "Alice", avatar_url: null },
  post_images: [
    { id: "image-2", storage_path: "user-1/post-1/2.jpg", width: 200, height: 200, sort_order: 1 },
    { id: "image-1", storage_path: "user-1/post-1/1.jpg", width: 100, height: 100, sort_order: 0 },
  ],
};

describe("post data", () => {
  it("maps author and images in sort order", () => {
    const result = mapPostRow(rawPost, { likeCount: 2, commentCount: 1 });

    expect(result.id).toBe("post-1");
    expect(result.author.username).toBe("alice");
    expect(result.images.map((image) => image.id)).toEqual(["image-1", "image-2"]);
    expect(result.likeCount).toBe(2);
  });

  it("keeps an image when its signed URL fails", async () => {
    const result = await createSignedImageUrls(
      [{ id: "image-1", storagePath: "user-1/post-1/1.jpg", signedUrl: null, width: null, height: null, sortOrder: 0 }],
      {
        storage: {
          from: vi.fn(() => ({
            createSignedUrl: vi.fn().mockResolvedValue({ data: null, error: new Error("expired") }),
          })),
        },
      } as any,
    );

    expect(result[0].signedUrl).toBeNull();
  });

  it("uses a twenty-item range for the first timeline page", async () => {
    const range = vi.fn().mockResolvedValue({ data: [], error: null });
    const query = {
      select: vi.fn(() => query),
      eq: vi.fn(() => query),
      order: vi.fn(() => query),
      range,
    };
    const client = { from: vi.fn(() => query) } as any;

    await fetchTimelinePage({ client, limit: 20, offset: 0 });

    expect(range).toHaveBeenCalledWith(0, 19);
  });
});
