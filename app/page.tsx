import { redirect } from "next/navigation";

export default function RootPage() {
  // MVP: 바로 홈으로 (나중에 auth 체크 추가)
  redirect("/home");
}
