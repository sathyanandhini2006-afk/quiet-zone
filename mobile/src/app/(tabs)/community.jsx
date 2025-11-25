import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  useColorScheme,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  TextInput,
  Alert,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import {
  Plus,
  Heart,
  MessageCircle,
  Calendar,
  Users,
  Megaphone,
  HelpCircle,
  Send,
  X,
} from "lucide-react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function CommunityScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const queryClient = useQueryClient();

  const [activeFilter, setActiveFilter] = useState("all");
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [showComments, setShowComments] = useState(null);
  const [newPostData, setNewPostData] = useState({
    author_name: "",
    post_type: "update",
    title: "",
    content: "",
  });
  const [newComment, setNewComment] = useState("");

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  // Fetch community posts
  const {
    data: postsData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["community-posts", activeFilter],
    queryFn: async () => {
      const url =
        activeFilter === "all"
          ? "/api/community/posts"
          : `/api/community/posts?type=${activeFilter}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch posts");
      }
      return response.json();
    },
  });

  // Fetch comments for a specific post
  const { data: commentsData } = useQuery({
    queryKey: ["post-comments", showComments],
    queryFn: async () => {
      if (!showComments) return { comments: [] };
      const response = await fetch(
        `/api/community/posts/${showComments}/comments`,
      );
      if (!response.ok) {
        throw new Error("Failed to fetch comments");
      }
      return response.json();
    },
    enabled: !!showComments,
  });

  // Create new post mutation
  const createPostMutation = useMutation({
    mutationFn: async (postData) => {
      const response = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });
      if (!response.ok) {
        throw new Error("Failed to create post");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community-posts"] });
      setShowNewPostModal(false);
      setNewPostData({
        author_name: "",
        post_type: "update",
        title: "",
        content: "",
      });
      Alert.alert("Success", "Your post has been shared with the community!");
    },
    onError: () => {
      Alert.alert("Error", "Failed to create post. Please try again.");
    },
  });

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async ({ postId, author_name, content }) => {
      const response = await fetch(`/api/community/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author_name, content }),
      });
      if (!response.ok) {
        throw new Error("Failed to add comment");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["post-comments", showComments],
      });
      queryClient.invalidateQueries({ queryKey: ["community-posts"] });
      setNewComment("");
    },
    onError: () => {
      Alert.alert("Error", "Failed to add comment. Please try again.");
    },
  });

  if (!fontsLoaded) {
    return null;
  }

  const filters = [
    { key: "all", label: "All Posts", icon: Users },
    { key: "update", label: "Updates", icon: Calendar },
    { key: "request", label: "Requests", icon: HelpCircle },
    { key: "announcement", label: "News", icon: Megaphone },
  ];

  const getPostTypeColor = (postType) => {
    switch (postType) {
      case "announcement":
        return "#EF4444"; // Red
      case "request":
        return "#F59E0B"; // Orange
      case "update":
        return "#10B981"; // Green
      default:
        return "#6B7280"; // Gray
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const handleCreatePost = () => {
    if (
      !newPostData.author_name.trim() ||
      !newPostData.title.trim() ||
      !newPostData.content.trim()
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }
    createPostMutation.mutate(newPostData);
  };

  const handleAddComment = (postId) => {
    if (!newComment.trim()) return;

    addCommentMutation.mutate({
      postId,
      author_name: "Community Member", // In a real app, this would come from user auth
      content: newComment.trim(),
    });
  };

  const posts = postsData?.posts || [];

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? "#121212" : "#FFFFFF" }}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          backgroundColor: isDark ? "#121212" : "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: isDark ? "#333333" : "#F0F0F0",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 28,
              fontFamily: "Inter_600SemiBold",
              color: isDark ? "#FFFFFF" : "#000000",
            }}
          >
            Community
          </Text>
          <TouchableOpacity
            onPress={() => setShowNewPostModal(true)}
            style={{
              backgroundColor: "#00B86C",
              borderRadius: 20,
              paddingHorizontal: 16,
              paddingVertical: 8,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Plus size={16} color="#FFFFFF" />
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_500Medium",
                color: "#FFFFFF",
              }}
            >
              New Post
            </Text>
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12 }}
        >
          {filters.map((filter) => {
            const Icon = filter.icon;
            const isActive = activeFilter === filter.key;
            return (
              <TouchableOpacity
                key={filter.key}
                onPress={() => setActiveFilter(filter.key)}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: isActive
                    ? "#00B86C"
                    : isDark
                      ? "#1E1E1E"
                      : "#F8F9FA",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Icon
                  size={16}
                  color={isActive ? "#FFFFFF" : isDark ? "#9CA3AF" : "#6B7280"}
                />
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_500Medium",
                    color: isActive
                      ? "#FFFFFF"
                      : isDark
                        ? "#9CA3AF"
                        : "#6B7280",
                  }}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Posts Feed */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 20,
        }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        showsVerticalScrollIndicator={false}
      >
        {posts.length === 0 && !isLoading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 60,
            }}
          >
            <MessageCircle size={48} color={isDark ? "#6B7280" : "#9CA3AF"} />
            <Text
              style={{
                fontSize: 18,
                fontFamily: "Inter_600SemiBold",
                color: isDark ? "#FFFFFF" : "#000000",
                marginTop: 16,
                marginBottom: 8,
              }}
            >
              No posts yet
            </Text>
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_400Regular",
                color: isDark ? "#9CA3AF" : "#6B7280",
                textAlign: "center",
                paddingHorizontal: 40,
              }}
            >
              Be the first to share something with the community
            </Text>
          </View>
        ) : (
          posts.map((post) => (
            <View
              key={post.id}
              style={{
                marginHorizontal: 20,
                marginTop: 16,
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                borderRadius: 12,
                padding: 16,
                borderWidth: 1,
                borderColor: isDark ? "#333333" : "#E5E7EB",
              }}
            >
              {/* Post Header */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: getPostTypeColor(post.post_type),
                    justifyContent: "center",
                    alignItems: "center",
                    marginRight: 12,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: "Inter_600SemiBold",
                      color: "#FFFFFF",
                    }}
                  >
                    {post.author_name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: "Inter_500Medium",
                      color: isDark ? "#FFFFFF" : "#000000",
                    }}
                  >
                    {post.author_name}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <View
                      style={{
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        borderRadius: 12,
                        backgroundColor:
                          getPostTypeColor(post.post_type) + "20",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontFamily: "Inter_500Medium",
                          color: getPostTypeColor(post.post_type),
                        }}
                      >
                        {post.post_type}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontSize: 12,
                        fontFamily: "Inter_400Regular",
                        color: isDark ? "#9CA3AF" : "#6B7280",
                      }}
                    >
                      {formatTimeAgo(post.created_at)}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Post Content */}
              <Text
                style={{
                  fontSize: 18,
                  fontFamily: "Inter_600SemiBold",
                  color: isDark ? "#FFFFFF" : "#000000",
                  marginBottom: 8,
                }}
              >
                {post.title}
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_400Regular",
                  color: isDark ? "#E5E7EB" : "#374151",
                  lineHeight: 24,
                  marginBottom: 16,
                }}
              >
                {post.content}
              </Text>

              {/* Post Actions */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 20,
                  paddingTop: 12,
                  borderTopWidth: 1,
                  borderTopColor: isDark ? "#333333" : "#E5E7EB",
                }}
              >
                <TouchableOpacity
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Heart size={20} color={isDark ? "#9CA3AF" : "#6B7280"} />
                  <Text
                    style={{
                      fontSize: 14,
                      fontFamily: "Inter_400Regular",
                      color: isDark ? "#9CA3AF" : "#6B7280",
                    }}
                  >
                    {post.likes_count}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowComments(post.id)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <MessageCircle
                    size={20}
                    color={isDark ? "#9CA3AF" : "#6B7280"}
                  />
                  <Text
                    style={{
                      fontSize: 14,
                      fontFamily: "Inter_400Regular",
                      color: isDark ? "#9CA3AF" : "#6B7280",
                    }}
                  >
                    {post.comments_count}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* New Post Modal */}
      <Modal
        visible={showNewPostModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View
          style={{ flex: 1, backgroundColor: isDark ? "#121212" : "#FFFFFF" }}
        >
          <View
            style={{
              paddingTop: insets.top + 16,
              paddingHorizontal: 20,
              paddingBottom: 16,
              borderBottomWidth: 1,
              borderBottomColor: isDark ? "#333333" : "#E5E7EB",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity onPress={() => setShowNewPostModal(false)}>
              <X size={24} color={isDark ? "#FFFFFF" : "#000000"} />
            </TouchableOpacity>
            <Text
              style={{
                fontSize: 18,
                fontFamily: "Inter_600SemiBold",
                color: isDark ? "#FFFFFF" : "#000000",
              }}
            >
              New Post
            </Text>
            <TouchableOpacity
              onPress={handleCreatePost}
              disabled={createPostMutation.isLoading}
              style={{
                backgroundColor: "#00B86C",
                borderRadius: 20,
                paddingHorizontal: 16,
                paddingVertical: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: "Inter_500Medium",
                  color: "#FFFFFF",
                }}
              >
                Post
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1, padding: 20 }}>
            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_500Medium",
                  color: isDark ? "#FFFFFF" : "#000000",
                  marginBottom: 8,
                }}
              >
                Your Name
              </Text>
              <TextInput
                value={newPostData.author_name}
                onChangeText={(text) =>
                  setNewPostData({ ...newPostData, author_name: text })
                }
                placeholder="Enter your name"
                placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                style={{
                  backgroundColor: isDark ? "#1E1E1E" : "#F9FAFB",
                  borderWidth: 1,
                  borderColor: isDark ? "#333333" : "#D1D5DB",
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  fontFamily: "Inter_400Regular",
                  color: isDark ? "#FFFFFF" : "#000000",
                }}
              />
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_500Medium",
                  color: isDark ? "#FFFFFF" : "#000000",
                  marginBottom: 8,
                }}
              >
                Post Type
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 12 }}
              >
                {["update", "request", "announcement"].map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() =>
                      setNewPostData({ ...newPostData, post_type: type })
                    }
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 8,
                      borderRadius: 20,
                      backgroundColor:
                        newPostData.post_type === type
                          ? getPostTypeColor(type)
                          : isDark
                            ? "#1E1E1E"
                            : "#F8F9FA",
                      borderWidth: 1,
                      borderColor:
                        newPostData.post_type === type
                          ? getPostTypeColor(type)
                          : isDark
                            ? "#333333"
                            : "#E5E7EB",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontFamily: "Inter_500Medium",
                        color:
                          newPostData.post_type === type
                            ? "#FFFFFF"
                            : isDark
                              ? "#9CA3AF"
                              : "#6B7280",
                        textTransform: "capitalize",
                      }}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_500Medium",
                  color: isDark ? "#FFFFFF" : "#000000",
                  marginBottom: 8,
                }}
              >
                Title
              </Text>
              <TextInput
                value={newPostData.title}
                onChangeText={(text) =>
                  setNewPostData({ ...newPostData, title: text })
                }
                placeholder="What's your post about?"
                placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                style={{
                  backgroundColor: isDark ? "#1E1E1E" : "#F9FAFB",
                  borderWidth: 1,
                  borderColor: isDark ? "#333333" : "#D1D5DB",
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  fontFamily: "Inter_400Regular",
                  color: isDark ? "#FFFFFF" : "#000000",
                }}
              />
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_500Medium",
                  color: isDark ? "#FFFFFF" : "#000000",
                  marginBottom: 8,
                }}
              >
                Content
              </Text>
              <TextInput
                value={newPostData.content}
                onChangeText={(text) =>
                  setNewPostData({ ...newPostData, content: text })
                }
                placeholder="Share more details..."
                placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                style={{
                  backgroundColor: isDark ? "#1E1E1E" : "#F9FAFB",
                  borderWidth: 1,
                  borderColor: isDark ? "#333333" : "#D1D5DB",
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  fontFamily: "Inter_400Regular",
                  color: isDark ? "#FFFFFF" : "#000000",
                  minHeight: 120,
                }}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Comments Modal */}
      <Modal
        visible={!!showComments}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View
          style={{ flex: 1, backgroundColor: isDark ? "#121212" : "#FFFFFF" }}
        >
          <View
            style={{
              paddingTop: insets.top + 16,
              paddingHorizontal: 20,
              paddingBottom: 16,
              borderBottomWidth: 1,
              borderBottomColor: isDark ? "#333333" : "#E5E7EB",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity onPress={() => setShowComments(null)}>
              <X size={24} color={isDark ? "#FFFFFF" : "#000000"} />
            </TouchableOpacity>
            <Text
              style={{
                fontSize: 18,
                fontFamily: "Inter_600SemiBold",
                color: isDark ? "#FFFFFF" : "#000000",
              }}
            >
              Comments
            </Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView style={{ flex: 1, padding: 20 }}>
            {commentsData?.comments.map((comment) => (
              <View
                key={comment.id}
                style={{
                  backgroundColor: isDark ? "#1E1E1E" : "#F9FAFB",
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 12,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontFamily: "Inter_500Medium",
                      color: isDark ? "#FFFFFF" : "#000000",
                    }}
                  >
                    {comment.author_name}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      fontFamily: "Inter_400Regular",
                      color: isDark ? "#9CA3AF" : "#6B7280",
                      marginLeft: 8,
                    }}
                  >
                    {formatTimeAgo(comment.created_at)}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_400Regular",
                    color: isDark ? "#E5E7EB" : "#374151",
                    lineHeight: 20,
                  }}
                >
                  {comment.content}
                </Text>
              </View>
            ))}
          </ScrollView>

          <View
            style={{
              padding: 20,
              paddingBottom: insets.bottom + 20,
              borderTopWidth: 1,
              borderTopColor: isDark ? "#333333" : "#E5E7EB",
            }}
          >
            <View style={{ flexDirection: "row", gap: 12 }}>
              <TextInput
                value={newComment}
                onChangeText={setNewComment}
                placeholder="Add a comment..."
                placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                style={{
                  flex: 1,
                  backgroundColor: isDark ? "#1E1E1E" : "#F9FAFB",
                  borderWidth: 1,
                  borderColor: isDark ? "#333333" : "#D1D5DB",
                  borderRadius: 20,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  fontSize: 16,
                  fontFamily: "Inter_400Regular",
                  color: isDark ? "#FFFFFF" : "#000000",
                }}
              />
              <TouchableOpacity
                onPress={() => handleAddComment(showComments)}
                disabled={!newComment.trim() || addCommentMutation.isLoading}
                style={{
                  backgroundColor: "#00B86C",
                  borderRadius: 20,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Send size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
