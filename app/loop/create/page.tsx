import type { Metadata } from "next";
import LoopCreateExperience from "@/components/loop/LoopCreateExperience";
import "../loop.css";
import "./create.css";

export const metadata: Metadata = {
  title: "Create a LOOP | NODE LOOP",
  description: "Define and create your next meaningful commitment.",
};

export default function LoopCreatePage() {
  return <LoopCreateExperience />;
}
