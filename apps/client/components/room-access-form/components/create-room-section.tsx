/**
 * Create room section component that provides room creation form.
 * Features:
 * - Name input validation
 * - Submit handling
 * - Loading states
 * - Error display
 *
 * By Dulapah Vibulsanti (https://dulapahv.dev)
 */

import { Form } from "@base-ui/react/form";
import { PlusCircleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { STARTER_TEMPLATES } from "@/lib/realtime/starter-templates";

import type { CreateRoomForm } from "../types";
import { NameField } from "./name-field";

interface CreateRoomSectionProps {
  error: string | null;
  isJoining: boolean;
  isSubmitting: boolean;
  onSubmit: (data: CreateRoomForm) => void;
}

export const CreateRoomSection = ({
  error,
  onSubmit,
  isSubmitting,
  isJoining,
}: CreateRoomSectionProps) => {
  const isDisabled = isSubmitting || isJoining;

  return (
    <section aria-labelledby="create-room-heading">
      <Form
        className="flex flex-col space-y-2 sm:space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          const name = (formData.get("name") as string).trim();
          onSubmit({
            name,
            template: String(formData.get("template") ?? "blank"),
          });
        }}
      >
        <h2 className="text-lg font-medium sm:text-xl" id="create-room-heading">
          Create a Room
        </h2>
        <label className="grid gap-2 text-sm">
          Starter template
          <select
            className="border-input bg-background rounded-md border p-2"
            defaultValue="blank"
            disabled={isDisabled}
            name="template"
          >
            {Object.entries(STARTER_TEMPLATES).map(([id, template]) => (
              <option key={id} value={id}>
                {template.label}
              </option>
            ))}
          </select>
        </label>
        <NameField
          autoFocus
          disabled={isDisabled}
          labelClassName="text-sm font-medium sm:text-base"
        />
        <Button aria-busy={isSubmitting} disabled={isDisabled} type="submit">
          {isSubmitting ? <Spinner /> : <PlusCircleIcon aria-hidden="true" />}
          {isSubmitting ? "Creating..." : "Create Room"}
        </Button>
        {error && (
          <p className="text-destructive text-xs" role="alert">
            {error}
          </p>
        )}
      </Form>
    </section>
  );
};
