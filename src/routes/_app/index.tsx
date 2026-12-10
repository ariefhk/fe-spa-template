import { createFileRoute } from "@tanstack/react-router"

import { HomePage } from "@/components/pages/admin/home-page"

export const Route = createFileRoute("/_app/")({ component: HomePage })
