import { useMutation } from "@tanstack/react-query"

import type { LoginInput, LoginResponse } from "@/features/auth/login.type"
import { request } from "@/lib/api-client"
import type { MutationConfig } from "@/lib/react-query"

export const login = (input: LoginInput) =>
  request<LoginResponse>({
    method: "POST",
    url: "/auth/login",
    data: input,
  })

export const useLogin = (config?: MutationConfig<typeof login>) =>
  useMutation({ ...config, mutationFn: login })
