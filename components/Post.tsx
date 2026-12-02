import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { PostListItem } from "../utils/postTypes";

interface PostProps { post: PostListItem; }

function Post({ post }: PostProps) {
  const router = useRouter();
  const image = post.images.find((item) => item.signedUrl);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${post.author.displayName ?? post.author.username}의 게시글`}
      onPress={() => router.push({ pathname: "/posts/[id]", params: { id: post.id } })}
      style={styles.card}
    >
      {image?.signedUrl ? <Image source={{ uri: image.signedUrl }} style={styles.image} /> : <View accessibilityLabel="이미지를 불러올 수 없음" style={[styles.image, styles.imageFallback]}><Text style={styles.fallbackText}>이미지를 불러올 수 없습니다.</Text></View>}
      <View style={styles.content}>
        <Text style={styles.author}>{post.author.displayName ?? post.author.username}</Text>
        {post.caption ? <Text style={styles.caption} numberOfLines={3}>{post.caption}</Text> : null}
        <Text style={styles.meta}>좋아요 {post.likeCount} · 댓글 {post.commentCount}</Text>
      </View>
    </Pressable>
  );
}

export default Post;

const styles = StyleSheet.create({
  card: { backgroundColor: "#FFFFFF", marginBottom: 16 },
  image: { width: "100%", aspectRatio: 1, backgroundColor: "#E2E8F0" },
  imageFallback: { alignItems: "center", justifyContent: "center" },
  fallbackText: { color: "#64748B" },
  content: { padding: 16, gap: 8 },
  author: { color: "#0F172A", fontSize: 16, fontWeight: "700" },
  caption: { color: "#334155", fontSize: 15, lineHeight: 21 },
  meta: { color: "#64748B", fontSize: 13 },
});
