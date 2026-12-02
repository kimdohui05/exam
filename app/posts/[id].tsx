import { Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSession } from "../../components/Auth-Provider";
import { fetchPostDetail } from "../../utils/postData";
import { PostDetail } from "../../utils/postTypes";

function PostReadDetail() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const { session } = useSession();
  const postId = Array.isArray(id) ? id[0] : id;
  const [post, setPost] = useState<PostDetail | null>(null);
  const [state, setState] = useState<"loading" | "loaded" | "not_found" | "error">("loading");

  const load = useCallback(async () => {
    if (!postId) {
      setState("not_found");
      return;
    }
    setState("loading");
    try {
      const result = await fetchPostDetail(postId, { userId: session?.user.id });
      if (!result) {
        setPost(null);
        setState("not_found");
        return;
      }
      setPost(result);
      setState("loaded");
    } catch {
      setState("error");
    }
  }, [postId, session?.user.id]);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  if (state === "loading") {
    return <View style={styles.state}><ActivityIndicator color="#2563EB" /><Text>게시글을 불러오는 중입니다.</Text></View>;
  }
  if (state === "not_found") {
    return <View style={styles.state}><Text>게시글을 찾을 수 없습니다.</Text><Pressable onPress={() => void load()}><Text style={styles.action}>다시 시도</Text></Pressable></View>;
  }
  if (state === "error" || !post) {
    return <View style={styles.state}><Text style={styles.error}>게시글을 불러오지 못했습니다.</Text><Pressable onPress={() => void load()}><Text style={styles.action}>다시 시도</Text></Pressable></View>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: "게시글" }} />
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.carousel}>
        {post.images.map((image) => image.signedUrl ? <Image key={image.id} source={{ uri: image.signedUrl }} style={styles.detailImage} /> : <View key={image.id} style={[styles.detailImage, styles.imageFallback]}><Text>이미지를 불러올 수 없습니다.</Text></View>)}
      </ScrollView>
      <View style={styles.content}>
        <Text style={styles.author}>{post.author.displayName ?? post.author.username}</Text>
        {post.caption ? <Text style={styles.caption}>{post.caption}</Text> : null}
        <Text style={styles.meta}>좋아요 {post.likeCount} · 댓글 {post.commentCount}</Text>
        <Text style={styles.sectionTitle}>댓글</Text>
        {post.comments.length === 0 ? <Text style={styles.muted}>첫 댓글을 남겨보세요.</Text> : post.comments.map((comment) => <View key={comment.id} style={styles.comment}><Text style={styles.commentAuthor}>{comment.author.displayName ?? comment.author.username}</Text><Text>{comment.body}</Text></View>)}
      </View>
    </ScrollView>
  );
}

export default PostReadDetail;

const styles = StyleSheet.create({
  container: { paddingBottom: 32, backgroundColor: "#F8FAFC" },
  carousel: { backgroundColor: "#E2E8F0" },
  detailImage: { width: 360, aspectRatio: 1 },
  imageFallback: { alignItems: "center", justifyContent: "center" },
  content: { padding: 20, gap: 12 },
  author: { color: "#0F172A", fontSize: 18, fontWeight: "700" },
  caption: { color: "#334155", fontSize: 16, lineHeight: 23 },
  meta: { color: "#64748B" },
  sectionTitle: { color: "#0F172A", fontSize: 18, fontWeight: "700", marginTop: 12 },
  comment: { backgroundColor: "#FFFFFF", padding: 12, gap: 4 },
  commentAuthor: { fontWeight: "700" },
  muted: { color: "#64748B" },
  state: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
  error: { color: "#B91C1C" },
  action: { color: "#2563EB", fontWeight: "700" },
});
