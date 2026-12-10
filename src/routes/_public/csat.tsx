import { createFileRoute } from "@tanstack/react-router"

import { CsatPage } from "@/components/pages/public/csat-page"

export const Route = createFileRoute("/_public/csat")({ component: CsatPage })
