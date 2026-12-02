export interface ProfileSummary {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

export interface PostImageView {
  id: string;
  storagePath: string;
  signedUrl: string | null;
  width: number | null;
  height: number | null;
  sortOrder: number;
}

export interface CommentView {
  id: string;
  postId: string;
  author: ProfileSummary;
  body: string;
  createdAt: string;
  updatedAt: string;
  isMine: boolean;
}

export interface PostListItem {
  id: string;
  author: ProfileSummary;
  caption: string | null;
  images: PostImageView[];
  createdAt: string;
  likeCount: number;
  commentCount: number;
}

export interface PostDetail extends PostListItem {
  comments: CommentView[];
  isLiked: boolean;
}
