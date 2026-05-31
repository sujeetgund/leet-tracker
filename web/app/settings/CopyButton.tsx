"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button 
      onClick={handleCopy}
      className="rounded-full px-6 py-6 font-bold text-base"
      size="lg"
    >
      {copied ? <Check size={20} className="mr-2" /> : <Copy size={20} className="mr-2" />}
      {copied ? "Copied!" : "Copy Key"}
    </Button>
  );
}
