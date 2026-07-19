"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CreateRestaurantForm } from "@/components/dashboard/CreateRestaurantForm";

export function CreateRestaurantDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>Nuevo restaurante</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear restaurante</DialogTitle>
        </DialogHeader>
        <CreateRestaurantForm onCreated={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
