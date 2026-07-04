import { useCallback } from "react";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminUserTodos } from "@features/admin-users/users/actions/getAdminUserTodos";
import { adminSoftDeleteTodo } from "@features/admin-users/users/actions/adminSoftDeleteTodo";
import { useErrorTranslation } from "@/5shared/lib/errors";

export function useUserTodoList(userId: number) {
  const queryClient = useQueryClient();
  const translateError = useErrorTranslation();

  const { data: result } = useSuspenseQuery({
    queryKey: ["admin-todos", userId],
    queryFn: () => getAdminUserTodos(userId),
    staleTime: 0, // всегда свежие данные для админки
  });

  const deleteMutation = useMutation({
    mutationFn: (todoId: number) => adminSoftDeleteTodo(todoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-todos", userId] });
    },
  });

  const handleDelete = useCallback(
    (todoId: number) => {
      if (confirm("Вы уверены, что хотите удалить эту задачу?")) {
        deleteMutation.mutate(todoId);
      }
    },
    [deleteMutation]
  );

  const todos = result?.status === "success" ? result.data : [];
  const queryError = result?.status === "error" ? translateError(result.errorCode) : null;

  return {
    todos,
    queryError,
    isDeletePending: deleteMutation.isPending,
    isDeleteError: deleteMutation.isError,
    handleDelete,
  };
}
