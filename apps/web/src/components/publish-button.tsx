"use client";
import { usePublishZap } from "@/hooks/use-publish-zap";
import { CreateZapPayload } from "@/lib/types";
import { Button } from "./ui/button";
import { Spinner } from "./ui/sipinner";
import { toast } from "sonner";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

type PublishBUttonProps = CreateZapPayload;

export const PublishButton: React.FC<PublishBUttonProps> = ({
  actions,
  triggerId,
  triggerMetadata,
}) => {
  const { loading, publish, success } = usePublishZap();
  const router = useRouter();

  const handlePublish = async () => {
    const ok = await publish({ triggerId, triggerMetadata, actions });
    if (ok) router.push("/dashboard");
    else toast.error("Failed to publish zap");
  };

  return (
    <div className="absolute top-10 right-10 z-30 ">
      <Button
        className="flex gap-1 items-center font-medium "
        disabled={loading}
        variant={"purple"}
        onClick={handlePublish}
      >
        Publish {loading && <Spinner className="size-5" />}
      </Button>
    </div>
  );
};
