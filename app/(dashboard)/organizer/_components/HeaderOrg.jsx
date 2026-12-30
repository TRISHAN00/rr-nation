"use client";
import { useTheme } from "@/app/(admin)/dashboard/context/ThemeContext";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/app/components/ui/avatar";
import { Button } from "@/app/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { Input } from "@/app/components/ui/input";
import { useAuthContext } from "@/context/AuthContext";
import { logoutUser } from "@/services/auth.service";
import { Menu, Moon, Search, Sun, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDashboardOrganizerEvents } from "../context/OrganizerEventContext";

export function HeaderOrg({ onMenuClick }) {
    const { theme, setTheme } = useTheme();
    const { user } = useAuthContext();
    const { setSearch } = useDashboardOrganizerEvents();
    const router = useRouter();
    const [searchInput, setSearchInput] = useState("");

    const handleSearch = (event) => {
        if (event.key !== "Enter") return;
        setSearch(searchInput);
        router.push("/organizer/events");
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border bg-card px-3 md:px-6">
            {/* Opens the sidebar drawer on small screens */}
            <Button
                variant="ghost"
                size="icon"
                onClick={onMenuClick}
                className="shrink-0 lg:hidden"
                aria-label="Open menu"
            >
                <Menu className="h-5 w-5" />
            </Button>

            {/* Search */}
            <div className="relative w-full min-w-0 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    onKeyDown={handleSearch}
                    placeholder="Search events..."
                    className="pl-10 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary"
                />
            </div>

            {/* Actions */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-3">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                >
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-muted-foreground" />
                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-muted-foreground" />
                    <span className="sr-only">Toggle theme</span>
                </Button>



                {/* User Menu */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="gap-2 px-2">
                            {/* Name and email are hidden on phones, so an avatar must always show there. */}
                            <Avatar className={user?.image ? "h-8 w-8" : "h-8 w-8 md:hidden"}>
                                {user?.image && <AvatarImage src={user.image} />}
                                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                    <User className="h-4 w-4" />
                                </AvatarFallback>
                            </Avatar>

                            <div className="hidden flex-col items-start text-left md:flex">
                                {user?.role?.title && (
                                    <span className="text-sm font-medium">
                                        {user?.role?.title}
                                    </span>
                                )}

                                {user?.email && (
                                    <span className="text-xs text-muted-foreground">
                                        {user?.email}
                                    </span>
                                )}
                            </div>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>My Account</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                            <Link className=" flex items-center w-full" href={"/profile"}>
                                <User className="mr-2 h-4 w-4" />
                                Profile
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={logoutUser}
                            className="text-destructive"
                        >
                            Log out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
