"use client";

import { Plus } from "lucide-react";
import { useActionState } from "react";

import { FormError } from "@/components/form-error";
import { ImageFileInput } from "@/components/image-file-input";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { initialFormState } from "@/app/form-state";
import { createFabricAction } from "./actions.ts";

export function FabricForm() {
  const [state, formAction] = useActionState(
    createFabricAction,
    initialFormState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="fabric-name">Fabric name</Label>
        <Input
          id="fabric-name"
          name="name"
          required
          maxLength={120}
          placeholder="Washed linen"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="fabric-color">Color or tone</Label>
        <Input
          id="fabric-color"
          name="color"
          maxLength={80}
          placeholder="Oat, rust, sage…"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="fabric-description">Notes</Label>
        <Textarea
          id="fabric-description"
          name="description"
          maxLength={600}
          rows={3}
          placeholder="Where it came from, weight, leftover size…"
        />
      </div>

      <ImageFileInput name="photo" label="Fabric photo" />

      <FormError message={state.error} />

      <SubmitButton className="w-full" pendingLabel="Adding fabric…">
        <Plus />
        Add to stash
      </SubmitButton>
    </form>
  );
}
