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
import { ArrowRight, Ellipsis, List, Loader2, Plus, Search, Star, Trash2, X } from "lucide-react";
import { Link, redirect, useLoaderData, useRevalidator } from "react-router";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "~/components/ui/dropdown-menu";
import { useCreateList } from "~/hooks/use-create-list";
import { t } from "~/i18n";
import { getSubjectIcon, subjects } from "~/lib/subjects";
import { appRouter } from "~/server/main";
import { useTRPC } from "~/server/react";
import { createCallerFactory, createTRPCContext } from "~/server/trpc";
import type { Route } from "./+types/_index";

export async function loader({ request }: Route.LoaderArgs) {
  const context = await createTRPCContext({ headers: new Headers(request.headers), request });
  if (!context.user) {
    const { pathname, search } = new URL(request.url);
    throw redirect(`/auth/sign-in?next=${encodeURIComponent(pathname + search)}`);
  }

  const caller = createCallerFactory(appRouter)(context);
  const [recentItems, recentSessions] = await Promise.all([
    caller.list.getRecentItems(),
    caller.learning.getRecentSessions(),
  ]);

  return { recentLists: recentItems.recent_lists, recentSessions };
}

const listLinks = [
  { to: "/app/mylists", title: "mylists.title", icon: List },
  { to: "/app/favorites", title: "favorites.title", icon: Star },
];

export default function HomePage() {
  const { recentLists, recentSessions } = useLoaderData<typeof loader>();
  const [activeSession, ...otherSessions] = recentSessions;
  const isEmpty = !activeSession && recentLists.length === 0;
  const revalidator = useRevalidator();
  const trpc = useTRPC();
  const { createList, isCreating } = useCreateList();

  const removeRecentList = useMutation({
    ...trpc.list.rmListFromRecent.mutationOptions(),
    onSuccess: () => revalidator.revalidate(),
    onError: () => toast.error(t("errors.unknown")),
  });
  const removeSession = useMutation({
    ...trpc.learning.rmSession.mutationOptions(),
    onSuccess: () => revalidator.revalidate(),
    onError: () => toast.error(t("errors.unknown")),
  });

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 px-4 pt-7 pb-12 sm:px-8 sm:pt-10">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight sm:text-4xl">{t("home.dashboardTitle")}</h1>

      {activeSession && (
        <section aria-labelledby="resume-heading" className="mb-8">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 id="resume-heading" className="text-xl font-semibold tracking-tight">
              {t("home.resumeSession")}
            </h2>
            <SessionMenu
              name={activeSession.list.name}
              isRemoving={removeSession.isPending}
              onRemove={() => removeSession.mutate({ sessionId: activeSession.id })}
            />
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 sm:px-4">
            {getSubjectIcon(activeSession.list.subject as keyof typeof subjects, { className: "size-5 shrink-0" })}
            <p className="min-w-0 flex-1 wrap-break-word text-sm font-semibold sm:text-base">
              {activeSession.list.name}
            </p>
            <Button asChild className="h-10 gap-2 px-3">
              <Link to={`/app/session/${activeSession.id}`}>
                {t("home.resumeAction")}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </section>
      )}

      {isEmpty && (
        <section aria-labelledby="start-heading" className="mb-8 rounded-xl border border-border bg-card px-5 py-6 sm:px-7">
          <h2 id="start-heading" className="text-xl font-semibold">{t("home.startTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("home.startDescription")}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              type="button"
              size="lg"
              className="h-10 gap-2 px-4"
              disabled={isCreating}
              onClick={createList}
            >
              {isCreating ? <Loader2 className="animate-spin" /> : <Plus />}
              {t("home.newList")}
            </Button>
            <Button asChild size="lg" variant="outline" className="h-10 gap-2 px-4">
              <Link to="/app/search/lists">
                <Search aria-hidden="true" />
                {t("home.findList")}
              </Link>
            </Button>
          </div>
        </section>
      )}

      <div className={isEmpty ? "max-w-md" : "grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"}>
        {!isEmpty && (
          <section aria-labelledby="recent-lists-heading" className="min-w-0">
            <h2 id="recent-lists-heading" className="mb-3 text-xl font-semibold tracking-tight">{t("home.recentLists")}</h2>
            {recentLists.length === 0 ? (
              <p className="rounded-xl border border-border px-4 py-4 text-sm text-muted-foreground">{t("home.noOpenedLists")}</p>
            ) : (
              <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {recentLists.map((list) => {
                  const subject = subjects[list.subject as keyof typeof subjects];
                  return (
                    <li key={list.id} className="flex min-w-0 items-center gap-3 px-3 py-2.5 sm:px-4">
                      {subject ? (
                        <img src={subject.icon} alt="" className="size-5 shrink-0" />
                      ) : (
                        <List className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                      )}
                      <div className="min-w-0 flex-1">
                        <Link className="line-clamp-2 rounded-sm text-sm font-semibold wrap-break-word underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring" to={`/app/viewlist/${list.id}`}>
                          {list.name}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                          {subject && <span>{t(subject.labelKey)}</span>}
                          <Link className="max-w-full truncate rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring" to={`/app/viewuser/${list.user.id}`}>
                            {list.user.displayUsername ?? list.user.name}
                          </Link>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-10 text-muted-foreground"
                        aria-label={t("home.removeRecentList", { name: list.name })}
                        title={t("home.removeRecentList", { name: list.name })}
                        disabled={removeRecentList.isPending}
                        onClick={() => removeRecentList.mutate({ listId: list.id })}
                      >
                        <X />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        <div className="min-w-0 space-y-7">
          <nav aria-labelledby="library-heading">
            <h2 id="library-heading" className="mb-3 text-xl font-semibold tracking-tight">{t("home.library")}</h2>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {listLinks.map(({ to, title, icon: Icon }) => (
                <li key={to}>
                  <Link to={to} className="flex min-h-11 items-center gap-3 px-4 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                    <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                    {t(title)}
                    <ArrowRight className="ml-auto size-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {otherSessions.length > 0 && (
            <section aria-labelledby="other-sessions-heading">
              <h2 id="other-sessions-heading" className="mb-3 text-xl font-semibold tracking-tight">{t("home.otherSessions")}</h2>
              <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {otherSessions.map((session) => (
                  <li key={session.id} className="flex items-center gap-2 py-2 pr-2">
                    <Link to={`/app/session/${session.id}`} className="min-w-0 flex-1 rounded-sm py-1 pl-4 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                      <span className="line-clamp-2 wrap-break-word">{session.list.name}</span>
                    </Link>
                    <SessionMenu
                      name={session.list.name}
                      isRemoving={removeSession.isPending}
                      onRemove={() => removeSession.mutate({ sessionId: session.id })}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function SessionMenu({ name, isRemoving, onRemove }: { name: string; isRemoving: boolean; onRemove: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className="size-10 text-muted-foreground" aria-label={t("home.sessionOptions", { name })}>
          <Ellipsis aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem variant="destructive" disabled={isRemoving} onSelect={onRemove}>
          <Trash2 aria-hidden="true" />
          {t("home.deleteSession")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
