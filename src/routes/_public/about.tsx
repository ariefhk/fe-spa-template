import { createFileRoute } from "@tanstack/react-router"

import { AboutPage } from "@/components/pages/public/about-page"

export const Route = createFileRoute("/_public/about")({ component: AboutPage })
