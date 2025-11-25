
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { clientSchema, type ClientFormValues } from "@/lib/schemas"
import type { CreditClient } from "@/lib/types"

interface ClientFormProps {
  client: CreditClient | null;
  onSubmit: (data: CreditClient) => void;
}

export function ClientForm({ client, onSubmit }: ClientFormProps) {
  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: client?.name || "",
      contact: client?.contact || "",
    },
  })

  function handleFormSubmit(data: ClientFormValues) {
    const submittedClient: CreditClient = {
      ...data,
      id: client?.id || `new_${Date.now()}`,
    };
    onSubmit(submittedClient)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Client Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Stark Industries" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="contact"
          render={({ field }) => (
            <FormItem>
                <FormLabel>Contact / Contract Info</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., Tony Stark - C-123" {...field} />
                </FormControl>
                <FormDescription>
                    Unique identifier or contact person for this client.
                </FormDescription>
                <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Save changes</Button>
      </form>
    </Form>
  )
}
