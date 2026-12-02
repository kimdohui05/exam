import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import Post from "./Post";
import { fetchTimelinePage } from "../utils/postData";
import { PostListItem } from "../utils/postTypes";

const PAGE_SIZE = 20;

function Timeline() {
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(true);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setIsRefreshing(true); else setIsLoading(true);
    setError("");
    try {
      const nextPosts = await fetchTimelinePage({ limit: PAGE_SIZE, offset: refresh ? 0 : posts.length });
      if (refresh) setPosts(nextPosts); else setPosts((current) => [...current, ...nextPosts]);
      setHasMore(nextPosts.length === PAGE_SIZE);
    } catch {
      setError("게시글을 불러오지 못했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [posts.length]);

  useEffect(() => { void load(); }, []);

  const loadMore = async () => {
    if (isLoading || isRefreshing || isLoadingMore || !hasMore || posts.length === 0) return;
    setIsLoadingMore(true);
    setError("");
    try {
      const nextPosts = await fetchTimelinePage({ limit: PAGE_SIZE, offset: posts.length });
      setPosts((current) => [...current, ...nextPosts]);
      setHasMore(nextPosts.length === PAGE_SIZE);
    } catch {
      setError("게시글을 더 불러오지 못했습니다.");
    } finally {
      setIsLoadingMore(false);
    }
  };

  if (isLoading) return <View style={styles.state}><ActivityIndicator color="#2563EB" /><Text>게시글을 불러오는 중입니다.</Text></View>;
  if (error && posts.length === 0) return <View style={styles.state}><Text style={styles.error}>{error}</Text><Text accessibilityRole="button" onPress={() => void load(true)} style={styles.retry}>다시 시도</Text></View>;

  return (
    <FlatList
      contentContainerStyle={posts.length === 0 ? styles.emptyList : styles.list}
      data={posts}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={<View style={styles.state}><Text>아직 게시글이 없습니다.</Text><Text>첫 게시글을 작성해보세요.</Text></View>}
      ListFooterComponent={error ? <Text style={styles.error}>{error}</Text> : isLoadingMore ? <ActivityIndicator color="#2563EB" /> : null}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => void load(true)} />}
      renderItem={({ item }) => <Post post={item} />}
    />
  );
}

export default Timeline;

const styles = StyleSheet.create({
  list: { paddingBottom: 24 },
  emptyList: { flexGrow: 1 },
  state: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
  error: { color: "#B91C1C", textAlign: "center", padding: 12 },
  retry: { color: "#2563EB", fontWeight: "700" },
});
