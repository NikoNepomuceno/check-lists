import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Plus,
  Search,
  StickyNote,
  CheckSquare,
  Trash2,
  MoreVertical,
  Clock,
  Check,
  X,
  Filter,
  LayoutGrid,
  List as ListIcon,
  Archive,
  Star,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { AppItem, Note, Checklist, ChecklistItem } from './types';
import { cn } from '@/lib/utils';

const COLORS = [
  { name: 'Default', value: 'bg-card' },
  { name: 'Soft Red', value: 'bg-red-50 dark:bg-red-950/20' },
  { name: 'Soft Blue', value: 'bg-blue-50 dark:bg-blue-950/20' },
  { name: 'Soft Green', value: 'bg-green-50 dark:bg-green-950/20' },
  { name: 'Soft Yellow', value: 'bg-yellow-50 dark:bg-yellow-950/20' },
  { name: 'Soft Purple', value: 'bg-purple-50 dark:bg-purple-950/20' },
];

type DraftSnapshot = {
  type: 'note' | 'checklist';
  title: string;
  content: string;
  checklist: ChecklistItem[];
  color: string;
};

const createDraftSnapshot = (
  type: 'note' | 'checklist',
  title: string,
  content: string,
  checklist: ChecklistItem[],
  color: string
): DraftSnapshot => ({
  type,
  title,
  content,
  checklist,
  color,
});

export default function App() {
  const [items, setItems] = useState<AppItem[]>(() => {
    const saved = localStorage.getItem('draftly_items');
    return saved ? JSON.parse(saved) : [];
  });
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'note' | 'checklist'>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AppItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // New Item State
  const [newItemType, setNewItemType] = useState<'note' | 'checklist'>('note');
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemContent, setNewItemContent] = useState('');
  const [newItemChecklist, setNewItemChecklist] = useState<ChecklistItem[]>([]);
  const [newItemColor, setNewItemColor] = useState('bg-panel-bg');
  const [initialDraft, setInitialDraft] = useState<DraftSnapshot | null>(null);
  const hasUnsavedChangesRef = useRef(false);

  useEffect(() => {
    localStorage.setItem('draftly_items', JSON.stringify(items));
  }, [items]);

  const filteredItems = useMemo(() => {
    return items
      .filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.type === 'note' && item.content.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (item.type === 'checklist' && item.items.some(i => i.text.toLowerCase().includes(searchQuery.toLowerCase())));

        const matchesTab = activeTab === 'all' || item.type === activeTab;

        return matchesSearch && matchesTab;
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [items, searchQuery, activeTab]);

  const currentDraft = useMemo(() => {
    return createDraftSnapshot(
      newItemType,
      newItemTitle,
      newItemContent,
      newItemChecklist,
      newItemColor
    );
  }, [newItemType, newItemTitle, newItemContent, newItemChecklist, newItemColor]);

  const hasUnsavedChanges = useMemo(() => {
    if (!isDialogOpen || !initialDraft) return false;
    return JSON.stringify(currentDraft) !== JSON.stringify(initialDraft);
  }, [isDialogOpen, initialDraft, currentDraft]);

  useEffect(() => {
    hasUnsavedChangesRef.current = hasUnsavedChanges;
  }, [hasUnsavedChanges]);

  const closeEditorImmediately = useCallback(() => {
    setIsDialogOpen(false);
    setIsExitConfirmOpen(false);
    setEditingItem(null);
    setInitialDraft(null);
  }, []);

  const attemptCloseEditor = useCallback(() => {
    if (hasUnsavedChangesRef.current) {
      setIsExitConfirmOpen(true);
      return;
    }
    closeEditorImmediately();
  }, [closeEditorImmediately]);

  useEffect(() => {
    if (!isDialogOpen) return;

    const backGuardState = { draftlyEditorGuard: Date.now() };
    window.history.pushState(backGuardState, '');

    const onPopState = () => {
      if (hasUnsavedChangesRef.current) {
        setIsExitConfirmOpen(true);
        window.history.pushState(backGuardState, '');
        return;
      }
      closeEditorImmediately();
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [isDialogOpen, closeEditorImmediately]);

  const handleCreateItem = (type: 'note' | 'checklist') => {
    const snapshot = createDraftSnapshot(type, '', '', [], 'bg-panel-bg');
    setNewItemType(type);
    setEditingItem(null);
    setNewItemTitle('');
    setNewItemContent('');
    setNewItemChecklist([]);
    setNewItemColor('bg-panel-bg');
    setInitialDraft(snapshot);
    setIsDialogOpen(true);
  };

  const handleEditItem = (item: AppItem) => {
    const checklist = item.type === 'checklist' ? [...item.items] : [];
    const content = item.type === 'note' ? item.content : '';

    setEditingItem(item);
    setNewItemType(item.type);
    setNewItemTitle(item.title);
    setNewItemColor(item.color || 'bg-panel-bg');
    if (item.type === 'note') {
      setNewItemContent(item.content);
      setNewItemChecklist([]);
    } else {
      setNewItemContent('');
      setNewItemChecklist(checklist);
    }
    setInitialDraft(createDraftSnapshot(item.type, item.title, content, checklist, item.color || 'bg-panel-bg'));
    setIsDialogOpen(true);
  };

  const handleSaveItem = () => {
    if (!newItemTitle.trim()) return;

    const now = Date.now();
    if (editingItem) {
      setItems(prev => prev.map(item => {
        if (item.id === editingItem.id) {
          const base = {
            ...item,
            title: newItemTitle,
            updatedAt: now,
            color: newItemColor,
          };
          if (item.type === 'note') {
            return { ...base, content: newItemContent } as Note;
          } else {
            return { ...base, items: newItemChecklist } as Checklist;
          }
        }
        return item;
      }));
    } else {
      const id = Math.random().toString(36).substring(2, 9);
      const base = {
        id,
        title: newItemTitle,
        createdAt: now,
        updatedAt: now,
        color: newItemColor,
      };

      if (newItemType === 'note') {
        setItems(prev => [{ ...base, type: 'note', content: newItemContent } as Note, ...prev]);
      } else {
        setItems(prev => [{ ...base, type: 'checklist', items: newItemChecklist } as Checklist, ...prev]);
      }
    }

    closeEditorImmediately();
  };

  const handleEditorDialogOpenChange = (open: boolean) => {
    if (open) {
      setIsDialogOpen(true);
      return;
    }
    attemptCloseEditor();
  };

  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    if (expandedItemId === id) {
      setExpandedItemId(null);
    }
  };

  const toggleExpandedItem = (id: string) => {
    setExpandedItemId(prev => (prev === id ? null : id));
  };

  const toggleChecklistItem = (checklistId: string, itemId: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === checklistId && item.type === 'checklist') {
        return {
          ...item,
          updatedAt: Date.now(),
          items: item.items.map(i => i.id === itemId ? { ...i, completed: !i.completed } : i)
        };
      }
      return item;
    }));
  };

  const addChecklistItem = () => {
    const id = Math.random().toString(36).substring(2, 9);
    setNewItemChecklist(prev => [...prev, { id, text: '', completed: false }]);
  };

  const updateChecklistItemText = (id: string, text: string) => {
    setNewItemChecklist(prev => prev.map(i => i.id === id ? { ...i, text } : i));
  };

  const removeChecklistItem = (id: string) => {
    setNewItemChecklist(prev => prev.filter(i => i.id !== id));
  };

  return (
    <div className="min-h-screen bg-bg-dark text-text-main font-sans selection:bg-accent-dim selection:text-accent-theme">
      {/* Header */}
      <header className="sticky top-0 z-30 w-full border-b border-border-theme bg-panel-bg/90 backdrop-blur-md">
        <div className="container mx-auto h-20 px-4 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-10 h-10 border border-accent-theme/30 rounded flex items-center justify-center bg-accent-dim/20">
              <StickyNote className="w-6 h-6 text-accent-theme" />
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-normal tracking-wide text-accent-theme truncate">Draftly</h1>
          </div>

          <div className="flex-1 max-w-md mx-8 hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <Input
                placeholder="Search archives..."
                className="pl-10 bg-bg-dark/50 border-border-theme focus-visible:ring-accent-theme/50 text-text-main placeholder:text-text-muted rounded-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="text-text-muted hover:text-text-main hover:bg-accent-dim/20"
            >
              {viewMode === 'grid' ? <ListIcon className="w-5 h-5" /> : <LayoutGrid className="w-5 h-5" />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ variant: "default" }), "rounded-sm gap-2 bg-accent-theme text-bg-dark hover:bg-accent-theme/90 font-medium px-3 sm:px-6")}>
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline uppercase tracking-widest text-xs">New Entry</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-panel-bg border-border-theme text-text-main">
                <DropdownMenuItem onClick={() => handleCreateItem('note')} className="gap-2 focus:bg-accent-dim focus:text-accent-theme">
                  <StickyNote className="w-4 h-4" /> Note
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleCreateItem('checklist')} className="gap-2 focus:bg-accent-dim focus:text-accent-theme">
                  <CheckSquare className="w-4 h-4" /> Checklist
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Mobile Search */}
        <div className="mb-8 md:hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <Input
              placeholder="Search..."
              className="pl-10 bg-bg-dark/50 border-border-theme text-text-main placeholder:text-text-muted rounded-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Tabs / Filter */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 sm:mb-10 gap-4">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full sm:w-auto">
            <TabsList className="w-full sm:w-auto bg-panel-bg border border-border-theme p-1 rounded-sm overflow-x-auto whitespace-nowrap">
              <TabsTrigger value="all" className="rounded-sm data-[state=active]:bg-accent-dim data-[state=active]:text-accent-theme text-text-muted px-4 sm:px-6">All</TabsTrigger>
              <TabsTrigger value="note" className="rounded-sm data-[state=active]:bg-accent-dim data-[state=active]:text-accent-theme text-text-muted px-4 sm:px-6">Notes</TabsTrigger>
              <TabsTrigger value="checklist" className="rounded-sm data-[state=active]:bg-accent-dim data-[state=active]:text-accent-theme text-text-muted px-4 sm:px-6">Checklists</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-text-muted font-bold">
            <Filter className="w-3 h-3 text-accent-theme" />
            <span>{filteredItems.length} Entries Found</span>
          </div>
        </div>

        {/* Content Grid */}
        {filteredItems.length > 0 ? (
          <div className={cn(
            "grid gap-4 sm:gap-8",
            viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
          )}>
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  className={cn(
                    viewMode === 'grid' && expandedItemId === item.id && 'sm:col-span-2 lg:col-span-2 xl:col-span-2'
                  )}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <Card
                    className={cn(
                      "group relative h-full border-border-theme transition-all hover:border-accent-theme/50 cursor-pointer overflow-hidden rounded-sm",
                      item.color || 'bg-panel-bg'
                    )}
                    onClick={() => toggleExpandedItem(item.id)}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-xl font-serif font-normal leading-tight text-text-main group-hover:text-accent-theme transition-colors break-words">
                          {item.title}
                        </CardTitle>
                        <div className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "h-8 w-8 hover:bg-accent-dim/30 hover:text-accent-theme")}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-panel-bg border-border-theme text-text-main">
                              <DropdownMenuItem onClick={() => handleEditItem(item)} className="focus:bg-accent-dim focus:text-accent-theme">Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-500 focus:bg-red-500/10 focus:text-red-500" onClick={() => handleDeleteItem(item.id)}>Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-6">
                      {item.type === 'note' ? (
                        <p className={cn(
                          'text-sm font-serif text-text-main/70 whitespace-pre-wrap leading-relaxed',
                          expandedItemId === item.id ? 'line-clamp-none' : 'line-clamp-6'
                        )}>
                          {item.content}
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {(expandedItemId === item.id ? item.items : item.items.slice(0, 5)).map((checkItem) => (
                            <div
                              key={checkItem.id}
                              className="flex items-center gap-3"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleChecklistItem(item.id, checkItem.id);
                              }}
                            >
                              <Checkbox
                                checked={checkItem.completed}
                                className="h-4 w-4 border-accent-theme data-[state=checked]:bg-accent-theme data-[state=checked]:text-bg-dark rounded-none"
                              />
                              <span className={cn(
                                "text-sm break-words",
                                checkItem.completed ? "line-through text-text-muted" : "text-text-main/80"
                              )}>
                                {checkItem.text || "Empty item"}
                              </span>
                            </div>
                          ))}
                          {expandedItemId !== item.id && item.items.length > 5 && (
                            <p className="text-[10px] uppercase tracking-widest text-accent-theme font-bold pt-2">
                              + {item.items.length - 5} more tasks
                            </p>
                          )}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="pt-0 flex flex-wrap items-center justify-between gap-y-2 border-t border-border-theme/50 mt-auto py-4">
                      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] font-bold text-text-muted">
                        <Clock className="w-3 h-3 text-accent-theme" />
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </div>
                      <Badge variant="outline" className="text-[9px] uppercase tracking-[0.2em] border-accent-theme/30 text-accent-theme bg-accent-dim/10 rounded-none px-2">
                        {item.type}
                      </Badge>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 border border-border-theme rounded-full flex items-center justify-center mb-6 bg-panel-bg shadow-inner">
              <Search className="w-8 h-8 text-accent-theme/30" />
            </div>
            <h3 className="text-2xl font-serif font-normal text-text-main">The archives are empty</h3>
            <p className="text-text-muted max-w-sm mx-auto mt-3 text-sm leading-relaxed">
              {searchQuery ? "No entries match your search criteria. Try a different keyword." : "Begin your journey by documenting your first thought or creating a system checklist."}
            </p>
            {!searchQuery && (
              <div className="flex flex-col sm:flex-row w-full max-w-xs sm:max-w-none gap-3 sm:gap-4 mt-8 sm:mt-10">
                <Button onClick={() => handleCreateItem('note')} variant="outline" className="w-full sm:w-auto gap-2 border-border-theme hover:border-accent-theme hover:text-accent-theme rounded-none uppercase tracking-widest text-[10px] font-bold px-6">
                  <StickyNote className="w-4 h-4" /> New Note
                </Button>
                <Button onClick={() => handleCreateItem('checklist')} variant="outline" className="w-full sm:w-auto gap-2 border-border-theme hover:border-accent-theme hover:text-accent-theme rounded-none uppercase tracking-widest text-[10px] font-bold px-6">
                  <CheckSquare className="w-4 h-4" /> New Checklist
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleEditorDialogOpenChange}>
        <DialogContent className={cn(
          "sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0 border border-border-theme shadow-2xl transition-colors duration-500 rounded-none",
          newItemColor
        )}>
          <DialogHeader className="p-4 sm:p-8 pb-4">
            <div className="flex items-start sm:items-center justify-between gap-3 mb-6">
              <Badge variant="outline" className="uppercase tracking-[0.2em] text-[10px] font-bold border-accent-theme text-accent-theme rounded-none px-3 py-1">
                {newItemType}
              </Badge>
              <div className="flex flex-wrap justify-end items-center gap-2 max-w-[220px] sm:max-w-none">
                {COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setNewItemColor(color.value)}
                    className={cn(
                      "w-5 h-5 rounded-full border transition-all",
                      color.value,
                      newItemColor === color.value ? "border-accent-theme scale-125 shadow-[0_0_10px_rgba(197,160,89,0.3)]" : "border-border-theme hover:scale-110"
                    )}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
            <Input
              placeholder="Entry Title"
              className="text-2xl sm:text-3xl font-serif font-normal border-none bg-transparent focus-visible:ring-0 p-0 placeholder:text-text-muted text-text-main"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              autoFocus
            />
            <div className="text-[10px] uppercase tracking-[0.2em] text-accent-theme font-bold mt-4">
              {newItemType === 'note' ? 'Refinement Notes' : 'Implementation Checklist'}
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 px-4 sm:px-8 py-4">
            {newItemType === 'note' ? (
              <Textarea
                placeholder="Document your thoughts..."
                className="min-h-[220px] sm:min-h-[350px] border-none bg-transparent focus-visible:ring-0 p-0 resize-none text-base sm:text-lg font-serif leading-relaxed placeholder:text-text-muted/50 text-text-main/90"
                value={newItemContent}
                onChange={(e) => setNewItemContent(e.target.value)}
              />
            ) : (
              <div className="space-y-4">
                {newItemChecklist.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 group border-b border-border-theme/50 py-2">
                    <Checkbox
                      checked={item.completed}
                      className="h-5 w-5 border-accent-theme data-[state=checked]:bg-accent-theme data-[state=checked]:text-bg-dark rounded-none"
                      onCheckedChange={() => {
                        setNewItemChecklist(prev => prev.map(i => i.id === item.id ? { ...i, completed: !i.completed } : i));
                      }}
                    />
                    <Input
                      placeholder="Task description..."
                      className={cn(
                        "border-none bg-transparent focus-visible:ring-0 p-0 h-auto text-base",
                        item.completed ? "line-through text-text-muted" : "text-text-main"
                      )}
                      value={item.text}
                      onChange={(e) => updateChecklistItemText(item.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addChecklistItem();
                        }
                      }}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-text-muted hover:text-red-500 hover:bg-red-500/10"
                      onClick={() => removeChecklistItem(item.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-3 text-text-muted hover:text-accent-theme hover:bg-accent-dim/10 rounded-none py-6"
                  onClick={addChecklistItem}
                >
                  <Plus className="w-4 h-4" />
                  <span className="uppercase tracking-widest text-[10px] font-bold">Add Task</span>
                </Button>
              </div>
            )}
          </ScrollArea>

          <DialogFooter className="p-4 sm:p-8 pt-4 border-t border-border-theme/50 bg-bg-dark/20 backdrop-blur-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4">
              <div className="text-[10px] uppercase tracking-[0.2em] text-text-muted font-bold text-center sm:text-left">
                Last Synchronized: {new Date().toLocaleDateString()}
              </div>
              <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
                <Button variant="ghost" onClick={attemptCloseEditor} className="w-full sm:w-auto text-text-muted hover:text-text-main rounded-none uppercase tracking-widest text-[10px] font-bold">Discard</Button>
                <Button
                  onClick={handleSaveItem}
                  className="w-full sm:w-auto bg-accent-theme text-bg-dark hover:bg-accent-theme/90 rounded-none uppercase tracking-widest text-[10px] font-bold px-8"
                >
                  Commit Entry
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isExitConfirmOpen} onOpenChange={setIsExitConfirmOpen}>
        <DialogContent className="sm:max-w-md border border-border-theme bg-panel-bg rounded-none">
          <DialogHeader>
            <DialogTitle className="text-text-main">Uncommitted changes detected</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-text-muted">
            You have uncommitted changes. Do you want to continue and exit without saving?
          </p>
          <DialogFooter className="bg-transparent border-t-0 p-0 pt-4">
            <div className="flex flex-col-reverse sm:flex-row w-full justify-end gap-3">
              <Button variant="outline" className="rounded-none w-full sm:w-auto" onClick={() => setIsExitConfirmOpen(false)}>
                Stay
              </Button>
              <Button className="rounded-none bg-red-600 text-white hover:bg-red-700 w-full sm:w-auto" onClick={closeEditorImmediately}>
                Continue Exit
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
