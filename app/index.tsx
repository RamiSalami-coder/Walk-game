import { useState } from "react";
import { View, Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Page, Label, Body, Btn, Field, s, lime } from "../src/ui";
import Emblem from "../src/Emblem";
import { connected, join } from "../src/rooms";
import { useSession } from "../src/session";
export default function Home() {
  const { invite } = useLocalSearchParams<{ invite?: string }>(),
    [code, set] = useState(invite ?? ""),
    [joining, show] = useState(Boolean(invite)),
    [error, err] = useState(""),
    [busy, wait] = useState(false),
    room = useSession((s) => s.room);
  return (
    <Page title="">
      <Label>OUTDOOR ARCADE</Label>
      <Text style={[s.title, { fontSize: 62, lineHeight: 63 }]}>
        Treasure{"\n"}
        <Text style={{ color: lime }}>Hunt.</Text>
      </Text>
      <View style={{ overflow: "hidden", borderRadius: 18 }}>
        <Emblem />
      </View>
      <Body>
        Turn a public park into a puzzle trail. Find the keys, crack the codes,
        and open the final chest.
      </Body>
      {room ? (
        <Btn label="Resume expedition" onPress={() => router.push("/play")} />
      ) : (
        <Btn label="Create a game" onPress={() => router.push("/create")} />
      )}
      <Btn alt label="Join with a code" onPress={() => show(!joining)} />
      {joining &&
        (connected ? (
          <>
            <Field
              value={code}
              onChangeText={set}
              placeholder="Room code"
              autoCapitalize="characters"
            />
            <Btn
              label="Enter room"
              disabled={busy || !code.trim()}
              onPress={async () => {
                wait(true);
                try {
                  await join(code);
                  router.push("/play");
                } catch (e) {
                  err(String(e));
                } finally {
                  wait(false);
                }
              }}
            />
          </>
        ) : (
          <Body dim>
            This build uses local testing mode. Friend invitations require a
            connected room server.
          </Body>
        ))}
      {error && <Body>{error}</Body>}
      <View style={s.line} />
      <Btn alt label="Scout profile" onPress={() => router.push("/profile")} />
    </Page>
  );
}
