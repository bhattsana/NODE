import type { Metadata } from "next";
import LoopDashboard from "@/components/loop/LoopDashboard";
import "./loop.css";

export const metadata: Metadata = {
  title: "NODE LOOP | Execution Dashboard",
  description: "Your execution space for meaningful progress.",
};

export default function LoopPage() {
  return <LoopDashboard />;
}
