import type { PropsWithChildren } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  StyleSheet,
  type TextInputProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
export const lime = "#c2f963",
  bg = "#101510",
  muted = "#a1ac9e";
export const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  spread: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  line: { height: 1, backgroundColor: "#354132" },
  panel: { backgroundColor: "#1c251c", borderRadius: 16, padding: 16, gap: 12 },
  body: { fontSize: 16, color: "#eff3e9", lineHeight: 23 },
  meta: { fontSize: 11, fontWeight: "800", letterSpacing: 1.7, color: lime },
  title: {
    fontSize: 38,
    fontWeight: "900",
    lineHeight: 40,
    letterSpacing: -1.8,
    color: "#f0f4e9",
  },
  input: {
    backgroundColor: "#212a20",
    color: "white",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    minHeight: 49,
  },
});
export function Icon({
  n,
  size = 20,
  color = lime,
}: {
  n: keyof typeof Feather.glyphMap;
  size?: number;
  color?: string;
}) {
  return <Feather name={n} size={size} color={color} />;
}
export function Body({
  children,
  dim = false,
}: PropsWithChildren<{ dim?: boolean }>) {
  return <Text style={[s.body, dim && { color: muted }]}>{children}</Text>;
}
export function Label({ children }: PropsWithChildren) {
  return <Text style={s.meta}>{children}</Text>;
}
export function Title({ children }: PropsWithChildren) {
  return <Text style={s.title}>{children}</Text>;
}
export function Btn({
  label,
  onPress,
  alt = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  alt?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: disabled ? 0.4 : pressed ? 0.72 : 1,
        backgroundColor: alt ? "#243021" : lime,
        paddingHorizontal: 17,
        paddingVertical: 15,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
      })}
    >
      <Text
        style={{ color: alt ? "#ebf3e7" : bg, fontWeight: "800", fontSize: 16 }}
      >
        {label}
      </Text>
      <Icon n="arrow-up-right" size={17} color={alt ? lime : bg} />
    </Pressable>
  );
}
export function Field(props: TextInputProps) {
  return <TextInput placeholderTextColor={muted} {...props} style={s.input} />;
}
export function Page({
  children,
  title,
  back,
}: PropsWithChildren<{ title: string; back?: () => void }>) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          width: "100%",
          maxWidth: 650,
          alignSelf: "center",
          padding: 20,
          paddingBottom: 40,
          gap: 17,
        }}
      >
        <View style={s.spread}>
          <View style={s.row}>
            <Icon n="compass" />
            <Text
              style={{ color: "#edf4e9", fontWeight: "900", letterSpacing: 2 }}
            >
              FIELDQUEST
            </Text>
          </View>
          {back && (
            <Pressable accessibilityLabel="Go back" onPress={back} hitSlop={12}>
              <Icon n="arrow-left" />
            </Pressable>
          )}
        </View>
        <View style={s.line} />
        {title && <Title>{title}</Title>}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export function home() {
  router.replace("/");
}
export function Choices<T extends string | number>({
  items,
  value,
  set,
}: {
  items: T[];
  value: T;
  set: (x: T) => void;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
      {items.map((x) => (
        <Pressable
          key={x}
          onPress={() => set(x)}
          style={{
            backgroundColor: value === x ? lime : "#273225",
            borderRadius: 20,
            paddingHorizontal: 15,
            paddingVertical: 10,
          }}
        >
          <Text
            style={{ fontWeight: "700", color: value === x ? bg : "#d4dfcf" }}
          >
            {x}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
