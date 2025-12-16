import { useState, useMemo, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/toaster";
import { toast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import FollowUpHubConnector from '@/components/FollowUpHubConnector';
import UserReflectionHubConnector from '@/components/UserReflectionHubConnector';
import MovingAvatar from '@/components/MovingAvatar';
import {
  User,
  BookOpen,
  Calendar,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  GraduationCap,
  MoreHorizontal,
  ArrowRight,
  Trophy,
  UserCircle,
  CreditCard,
  CheckSquare,
  Share2,
  Copy,
  Mail,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

// Helper function to copy text using execCommand
function copyUsingExecCommand(text: string): boolean {
  try {
    // Create a temporary element with the text
    const element = document.createElement('div');
    element.textContent = text;
    element.style.position = 'fixed';
    element.style.left = '0';
    element.style.top = '0';
    element.style.opacity = '0';
    element.style.pointerEvents = 'none';
    element.style.zIndex = '-9999';

    document.body.appendChild(element);

    // Select the element's text
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();

    if (!selection) {
      document.body.removeChild(element);
      return false;
    }

    selection.removeAllRanges();
    selection.addRange(range);

    // Try to copy
    const successful = document.execCommand('copy');

    // Clean up
    selection.removeAllRanges();
    document.body.removeChild(element);

    return successful;
  } catch (err) {
    console.error('Copy failed:', err);
    return false;
  }
}

// Helper function to copy text using modern clipboard API or fallback
async function copyToClipboard(text: string): Promise<boolean> {
  // Try modern clipboard API first
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    console.debug('Clipboard API failed, trying fallback:', err);
  }

  // Fallback to execCommand which works in more contexts
  return copyUsingExecCommand(text);
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [shareLinkLoading, setShareLinkLoading] = useState(false);

  // Fetch share link when dialog opens
  useEffect(() => {
    if (showShareDialog && !shareLink) {
      const fetchShareLink = async () => {
        setShareLinkLoading(true);
        try {
          const response = await apiFetch('/api/user-reflection/share-twin', {
            method: 'POST',
          });

          if (response.ok) {
            const data = await response.json();
            const link = data?.data || data?.link || data?.url || data?.shareLink || null;
            if (link) {
              setShareLink(link);
            } else {
              toast({
                title: "Error",
                description: "Invalid response from server",
              });
            }
          } else {
            toast({
              title: "Error",
              description: "Failed to generate share link",
            });
          }
        } catch (error) {
          console.error('Error fetching share link:', error);
          toast({
            title: "Error",
            description: "Failed to generate share link",
          });
        } finally {
          setShareLinkLoading(false);
        }
      };

      fetchShareLink();
    }
  }, [showShareDialog, shareLink]);

  const navigationItems = useMemo(
    () => [
      {
        name: "Capture Your Personality",
        href: "/train-your-twin-app/milestones",
        icon: (props: any) => (
          <img
            src="https://cdn.builder.io/api/v1/image/assets%2F9eb589ffbc6c49358297f18e37def568%2F0fb538707ff246ea959191443a319ae0?format=webp&width=800"
            alt="Living CV"
            {...props}
          />
        ),
        // active when path starts with the href
        current: location.pathname.startsWith("/train-your-twin-app/milestones"),
        bgColor: "bg-electric-teal/5 hover:bg-electric-teal/10",
      },
      {
        name: "Courses",
        href: "/train-your-twin-app/courses",
        icon: GraduationCap,
        current: location.pathname.startsWith("/train-your-twin-app/courses"),
        locked: false,
        bgColor: "bg-logo-blue/5 hover:bg-logo-blue/10",
      },
      {
        name: "Track Your Progress",
        href: "/train-your-twin-app/analytics",
        icon: BarChart3,
        current: location.pathname.startsWith("/train-your-twin-app/analytics"),
        bgColor: "bg-gradient-start/5 hover:bg-gradient-start/10",
      },
      {
        name: "Completed Tasks",
        href: "/train-your-twin-app/completed-tasks",
        icon: CheckSquare,
        current: location.pathname.startsWith("/train-your-twin-app/completed-tasks"),
        bgColor: "bg-ai-accent/5 hover:bg-ai-accent/10",
      },
    ],
    [location.pathname],
  );

  return (
    <div className="w-full bg-background flex relative">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <FollowUpHubConnector />
        <UserReflectionHubConnector />
        <MovingAvatar />
      {/* Top Header */}
      <header className="bg-gradient-to-r from-logo-teal/8 via-electric-teal/5 to-neural-blue/8 border-b border-logo-teal/20 sticky top-0 z-30 shadow-lg shadow-logo-teal/10 flex-shrink-0 backdrop-blur-sm w-full">
        <div className="mx-auto w-full px-3 sm:px-4 md:px-6">
          <div className="flex h-12 sm:h-14 md:h-16 items-center justify-between gap-2 sm:gap-3">
            {/* Avatar + Twin Home */}
            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              <Link
                to="/train-your-twin-app"
                title="Living CV"
                aria-label="Living CV"
                className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-br from-electric-teal to-neural-blue flex items-center justify-center text-white font-bold text-xs shadow-lg ring-2 ring-ai-accent/30 cursor-pointer hover:ring-ai-accent/50 transition-all duration-200 flex-shrink-0"
              >
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2F9eb589ffbc6c49358297f18e37def568%2F0fb538707ff246ea959191443a319ae0?format=webp&width=800"
                  alt="Living CV"
                  className="w-5 h-5 sm:w-5 sm:h-5 md:w-6 md:h-6 rounded-full object-cover"
                />
              </Link>

              <Link
                to="/train-your-twin-app"
                className="hidden md:inline-block ml-0.5 text-[11px] sm:text-xs font-medium text-foreground hover:text-electric-teal truncate"
              >
                Living CV
              </Link>

            </div>

            {/* Navigation Section */}
            <div className="flex-1 flex justify-start max-w-4xl mx-auto px-2 lg:pl-6 items-center gap-3 lg:gap-4">
              {/* Desktop Navigation */}
              <nav className="hidden lg:flex space-x-2 2xl:space-x-3">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`
                        flex items-center space-x-1 lg:space-x-1 px-2 lg:px-2 py-1.5 rounded-lg text-xs 2xl:text-sm font-medium group font-poppins min-h-[32px] touch-manipulation
                        ${
                          item.current
                            ? "bg-gradient-to-r from-electric-teal/10 to-neural-blue/10 text-electric-teal border border-electric-teal/20"
                            : item.locked
                              ? "text-foreground/80 cursor-not-allowed"
                              : `text-foreground ${item.bgColor}`
                        }
                      `}
                      onClick={(e) => {
                        if (item.locked) {
                          e.preventDefault();
                        }
                      }}
                    >
                                            <span
                        className={`${item.locked ? "opacity-50" : ""} whitespace-nowrap text-xs 2xl:text-sm font-medium`}
                      >
                        {item.name}
                      </span>
                      {item.locked && (
                        <div className="w-3 h-3 rounded-full border border-muted-foreground/30 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                        </div>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Share Twin Button - Desktop */}
              <Button
                variant="outline"
                size="sm"
                className="hidden lg:flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-gradient-to-r from-electric-teal/10 to-neural-blue/10 border-electric-teal/20 text-electric-teal hover:bg-gradient-to-r hover:from-electric-teal/20 hover:to-neural-blue/20 flex-shrink-0"
                onClick={() => setShowShareDialog(true)}
              >
                <Share2 className="h-3 w-3" />
                <span className="whitespace-nowrap font-medium">Share Twin</span>
              </Button>

              {/* Tablet Navigation - Enhanced Horizontal Scroll */}
              <nav
                className="hidden md:flex lg:hidden overflow-x-auto scrollbar-hide pb-0 flex-1"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                <div className="flex space-x-2 min-w-max px-2">
                  {navigationItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        className={`
                          flex flex-col items-center px-2 py-1.5 rounded-lg text-xs font-medium min-w-fit font-poppins touch-manipulation min-h-[40px]
                          ${
                            item.current
                              ? "bg-gradient-to-r from-electric-teal/10 to-neural-blue/10 text-electric-teal border border-electric-teal/20"
                              : item.locked
                                ? "text-foreground/80 cursor-not-allowed"
                                : `text-foreground ${item.bgColor}`
                          }
                        `}
                        onClick={(e) => {
                          if (item.locked) {
                            e.preventDefault();
                          }
                        }}
                      >
                                                <span
                          className={`${item.locked ? "opacity-50" : ""} text-center leading-tight text-[11px] font-medium`}
                        >
                          {item.name}
                        </span>
                        {item.locked && (
                          <div className="w-2 h-2 rounded-full border border-muted-foreground/30 flex items-center justify-center mt-1">
                            <div className="w-0.5 h-0.5 rounded-full bg-muted-foreground/30" />
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </nav>

              {/* Share Twin Button - Tablet */}
              <Button
                variant="outline"
                size="sm"
                className="hidden md:flex lg:hidden items-center gap-1 text-[10px] px-2 py-1.5 bg-gradient-to-r from-electric-teal/10 to-neural-blue/10 border-electric-teal/20 text-electric-teal hover:bg-gradient-to-r hover:from-electric-teal/20 hover:to-neural-blue/20 flex-shrink-0"
                onClick={() => setShowShareDialog(true)}
                title="Share Twin"
              >
                <Share2 className="h-3 w-3" />
                <span className="whitespace-nowrap font-medium">Share</span>
              </Button>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">

              {/* Enhanced User Menu */}
              <div className="flex items-center space-x-1.5 lg:space-x-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-gradient-to-br from-electric-teal to-neural-blue flex items-center justify-center text-white font-bold text-xs shadow-lg ring-2 ring-ai-accent/30 cursor-pointer hover:ring-ai-accent/50 transition-all duration-200">
                      {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-xs font-semibold leading-none text-gray-900 dark:text-white">
                          {user?.name}
                        </p>
                        <p className="text-xs leading-none text-gray-600 dark:text-gray-300">
                          {user?.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link
                        to="/train-your-twin-app"
                        className="text-xs font-medium text-gray-800 dark:text-gray-100 hover:text-electric-teal cursor-pointer"
                      >
                        <UserCircle className="mr-2 h-3 w-3" />
                        <span>Living CV</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        to="/train-your-twin-app/analytics"
                        className="text-xs font-medium text-gray-800 dark:text-gray-100 hover:text-electric-teal cursor-pointer"
                      >
                        <BarChart3 className="mr-2 h-3 w-3" />
                        <span>Track Your Progress</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        to="/train-your-twin-app/courses"
                        className="text-xs font-medium text-gray-800 dark:text-gray-100 hover:text-electric-teal cursor-pointer"
                      >
                        <BookOpen className="mr-2 h-3 w-3" />
                        <span>Courses</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => { logout(); navigate("/"); }}
                      className="text-xs font-medium text-red-600 hover:text-red-700 focus:text-red-700 cursor-pointer"
                    >
                      <LogOut className="mr-2 h-3 w-3" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Enhanced Mobile menu button */}
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden relative p-1.5 min-h-[36px] min-w-[36px] rounded-lg hover:bg-gray-100 touch-manipulation"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4 text-foreground" />
                ) : (
                  <Menu className="h-4 w-4 text-foreground" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Enhanced Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-gradient-to-b from-background to-logo-teal/8 shadow-lg">
            <div className="px-4 py-3 space-y-2 max-h-[70vh] overflow-y-auto">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`
                      flex items-center space-x-4 px-4 py-4 rounded-xl text-base font-medium touch-manipulation min-h-[60px] font-poppins
                      ${
                        item.current
                          ? "bg-gradient-to-r from-electric-teal/10 to-neural-blue/10 text-electric-teal border border-electric-teal/20"
                          : item.locked
                            ? "text-foreground/80 cursor-not-allowed bg-gray-100"
                            : `text-foreground ${item.bgColor}`
                      }
                    `}
                    onClick={(e) => {
                      if (item.locked) {
                        e.preventDefault();
                      } else {
                        setMobileMenuOpen(false);
                      }
                    }}
                  >
                    <div
                      className={`p-3 rounded-xl ${
                        item.current
                          ? "bg-white/20"
                          : item.locked
                            ? "bg-gray-200"
                            : "bg-gray-100"
                      }`}
                    >
                      <Icon
                        className={`h-6 w-6 ${item.locked ? "opacity-50" : item.current ? "text-white" : "text-blue-500"}`}
                      />
                    </div>
                    <div className="flex-1">
                      <span
                        className={`${item.locked ? "opacity-50" : ""} font-semibold`}
                      >
                        {item.name}
                      </span>
                      {item.name === "My Twin" && (
                        <p className="text-xs opacity-70 mt-0.5">
                          Your AI assistant
                        </p>
                      )}
                      {item.name === "Courses" && (
                        <p className="text-xs opacity-70 mt-0.5">
                          Skill development
                        </p>
                      )}
                    </div>
                    {item.locked && (
                      <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                      </div>
                    )}
                    {!item.locked && !item.current && (
                      <ArrowRight className="h-4 w-4 text-foreground/80" />
                    )}
                  </Link>
                );
              })}

              {/* Share Twin Button - Mobile */}
              <button
                onClick={() => {
                  setShowShareDialog(true);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center space-x-4 px-4 py-4 rounded-xl text-base font-medium touch-manipulation min-h-[60px] font-poppins w-full text-foreground bg-gradient-to-r from-electric-teal/5 to-neural-blue/5 hover:from-electric-teal/10 hover:to-neural-blue/10"
              >
                <div className="p-3 rounded-xl bg-gradient-to-br from-electric-teal/20 to-neural-blue/20">
                  <Share2 className="h-6 w-6 text-electric-teal" />
                </div>
                <div className="flex-1 text-left">
                  <span className="font-semibold">Share Twin</span>
                  <p className="text-xs opacity-70 mt-0.5">
                    Share your profile
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-foreground/80" />
              </button>

              {/* Mobile user actions */}
              <div className="pt-3 border-t border-border/50 mt-3">
                <Link
                  to="/"
                  className="flex items-center space-x-3 px-3 py-3 rounded-lg text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-gray-100 touch-manipulation min-h-[48px]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="p-2 rounded-lg bg-muted/30">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <span className="font-semibold">Back to AnansiAI</span>
                    <p className="text-xs opacity-70 mt-0.5">Marketing site</p>
                  </div>
                  <ArrowRight className="h-3 w-3 text-foreground/80" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Global toasts */}
      <Toaster />

      {/* Share Twin Dialog */}
      <Dialog
        open={showShareDialog}
        onOpenChange={(open) => {
          setShowShareDialog(open);
          if (!open) {
            setShareLink(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Share Your Twin</DialogTitle>
            <DialogDescription>
              Share your AI Twin profile with others to showcase your skills and personality.
            </DialogDescription>
          </DialogHeader>

          {shareLinkLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin h-6 w-6 border-2 border-electric-teal border-t-transparent rounded-full"></div>
              <p className="text-xs text-muted-foreground ml-2">Generating share link...</p>
            </div>
          ) : shareLink ? (
            <div className="space-y-3">
              {/* Share Link Display */}
              <div className="p-4 rounded-lg bg-gradient-to-r from-electric-teal/10 to-neural-blue/10 border border-electric-teal/20">
                <p className="text-xs font-medium text-foreground mb-2">Share Link:</p>
                <div className="flex items-center gap-2">
                  <input
                    ref={(ref) => {
                      if (ref) {
                        (window as any).__shareLinkInput = ref;
                      }
                    }}
                    type="text"
                    value={shareLink || ''}
                    readOnly
                    className="flex-1 px-3 py-2 bg-background border border-electric-teal/30 rounded-lg text-xs font-mono text-foreground cursor-text"
                    style={{ userSelect: 'all', WebkitUserSelect: 'all' }}
                    onClick={(e) => {
                      const input = e.target as HTMLInputElement;
                      input.select();
                      input.setSelectionRange(0, input.value.length);
                    }}
                  />
                  <button
                    onClick={async () => {
                      if (!shareLink) return;

                      // Try to copy the link text
                      let copied = false;

                      try {
                        // Method 1: Try clipboard API
                        if (navigator.clipboard?.writeText) {
                          await navigator.clipboard.writeText(shareLink);
                          copied = true;
                        }
                      } catch (err) {
                        console.debug('Clipboard API failed:', err);
                      }

                      // Method 2: If clipboard API failed, try selecting the input and using execCommand
                      if (!copied) {
                        try {
                          const inputElement = (window as any).__shareLinkInput as HTMLInputElement;
                          if (inputElement) {
                            inputElement.focus();
                            inputElement.select();
                            inputElement.setSelectionRange(0, inputElement.value.length);
                            copied = document.execCommand('copy');
                          }
                        } catch (err) {
                          console.debug('execCommand failed:', err);
                        }
                      }

                      // Method 3: Fallback with div selection
                      if (!copied) {
                        copied = copyUsingExecCommand(shareLink);
                      }

                      if (copied) {
                        toast({
                          title: "Copied!",
                          description: "Share link copied to clipboard",
                        });
                      } else {
                        // Fallback: select the text for manual copy
                        const inputElement = (window as any).__shareLinkInput as HTMLInputElement;
                        if (inputElement) {
                          inputElement.focus();
                          inputElement.select();
                          inputElement.setSelectionRange(0, inputElement.value.length);
                        }
                        toast({
                          title: "Select and Copy",
                          description: "Text selected - press Ctrl+C (or Cmd+C) to copy",
                        });
                      }
                    }}
                    className="p-2 rounded-lg bg-electric-teal hover:bg-electric-teal/90 text-white transition-colors flex-shrink-0"
                    title="Copy to clipboard"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Share via Email Option */}
              <button
                onClick={() => {
                  const subject = "Check out my AI Twin!";
                  const body = `I've created my AI Twin on AnansiAI. Check it out: ${shareLink}`;
                  window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                  setShowShareDialog(false);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-lg border border-electric-teal/20 hover:bg-gradient-to-r hover:from-electric-teal/10 hover:to-neural-blue/10 transition-colors"
              >
                <div className="p-2 rounded-lg bg-gradient-to-br from-neural-blue/20 to-cyber-blue/20">
                  <Mail className="h-5 w-5 text-neural-blue" />
                </div>
                <div className="text-left flex-1">
                  <p className="text-sm font-semibold text-foreground">Share via Email</p>
                  <p className="text-xs text-muted-foreground">Send to contacts</p>
                </div>
              </button>

              {/* Social Share Option */}
              <button
                onClick={() => {
                  const text = "I've created my AI Twin on AnansiAI! Check it out:";
                  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareLink)}`;
                  window.open(twitterUrl, "_blank");
                  setShowShareDialog(false);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-lg border border-electric-teal/20 hover:bg-gradient-to-r hover:from-electric-teal/10 hover:to-neural-blue/10 transition-colors"
              >
                <div className="p-2 rounded-lg bg-gradient-to-br from-electric-teal/20 to-logo-blue/20">
                  <Share2 className="h-5 w-5 text-logo-teal" />
                </div>
                <div className="text-left flex-1">
                  <p className="text-sm font-semibold text-foreground">Share on Social</p>
                  <p className="text-xs text-muted-foreground">Share on Twitter & more</p>
                </div>
              </button>
            </div>
          ) : (
            <div className="py-4 text-center">
              <p className="text-xs text-muted-foreground">Failed to generate share link. Please try again.</p>
            </div>
          )}

          <p className="text-xs text-muted-foreground text-center pt-2 border-t border-border">
            Your Twin profile showcases your personality, skills, and learning journey.
          </p>
        </DialogContent>
      </Dialog>

      {/* Main content */}
      <main
        className="flex-1 bg-gradient-to-br from-logo-teal/8 via-neural-blue/6 via-electric-teal/5 to-logo-blue/7 overflow-y-auto min-h-0"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-4 sm:py-6 lg:py-8 pb-8 sm:pb-12">
          <div className="w-full">{children}</div>
        </div>
      </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
