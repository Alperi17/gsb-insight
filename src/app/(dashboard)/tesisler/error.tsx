"use client";
import { ModuleError } from "@/components/modules/module-error";
export default function Error({ reset }: { error: Error; reset: () => void }) { return <ModuleError reset={reset} />; }
