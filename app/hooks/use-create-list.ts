// PolarLearn: A free and open-source learning platform.
// Copyright(C) 2024-2026 PolarNL Group
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as
// published by the Free Software Foundation, either version 3 of the
// License, or (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program.  If not, see <http://www.gnu.org/licenses/>.

import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { t } from "~/i18n";
import { useTRPC } from "~/server/react";

export function useCreateList() {
  const navigate = useNavigate();
  const trpc = useTRPC();
  const { mutate, isPending } = useMutation({
    ...trpc.list.createList.mutationOptions(),
    onSuccess: ({ id }) => navigate(`/app/editlist/${id}`),
    onError: () => toast.error(t("lists.create.error")),
  });

  return {
    createList: () => mutate({ name: t("lists.namePlaceholder"), subject: "other" }),
    isCreating: isPending,
  };
}
