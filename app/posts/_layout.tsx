import { Stack } from "expo-router";

function PostLayout(){
    return <Stack>
        <Stack.Screen name="create" />
        <Stack.Screen name="detail" />
        <Stack.Screen name="[id]" />
    </Stack>
}

export default PostLayout;
