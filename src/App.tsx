import { useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { AppHeader } from './components/app/AppHeader';
import { AppFilters } from './components/app/AppFilters';
import { ItemGrid } from './components/app/ItemGrid';
import { EmptyState } from './components/app/EmptyState';
import { EditorDialog } from './components/app/EditorDialog';
import { DeleteConfirmDialog } from './components/app/DeleteConfirmDialog';
import { ExitConfirmDialog } from './components/app/ExitConfirmDialog';
import { useItemsState } from './hooks/useItemsState';
import { useEditorState } from './hooks/useEditorState';
import { AppItem } from './types';

export default function App() {
  const [itemPendingDeletion, setItemPendingDeletion] = useState<AppItem | null>(null);

  const {
    setItems,
    expandedItemId,
    searchQuery,
    activeTab,
    viewMode,
    filteredItems,
    setSearchQuery,
    setActiveTab,
    setViewMode,
    handleDeleteItem,
    toggleExpandedItem,
    toggleChecklistItem,
  } = useItemsState();

  const {
    isDialogOpen,
    isExitConfirmOpen,
    newItemType,
    newItemTitle,
    newItemContent,
    newItemChecklist,
    newItemColor,
    setIsExitConfirmOpen,
    setNewItemColor,
    setNewItemTitle,
    setNewItemContent,
    handleCreateItem,
    handleEditItem,
    handleSaveItem,
    handleEditorDialogOpenChange,
    addChecklistItem,
    updateChecklistItemText,
    removeChecklistItem,
    toggleDraftChecklistItem,
    attemptCloseEditor,
    closeEditorImmediately,
  } = useEditorState(setItems);

  return (
    <div className="min-h-screen bg-bg-dark text-text-main font-sans selection:bg-accent-dim selection:text-accent-theme">
      <AppHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
        onCreateItem={handleCreateItem}
      />

      <main className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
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

        <AppFilters activeTab={activeTab} onTabChange={setActiveTab} filteredCount={filteredItems.length} />

        {filteredItems.length > 0 ? (
          <ItemGrid
            items={filteredItems}
            viewMode={viewMode}
            expandedItemId={expandedItemId}
            onToggleExpand={toggleExpandedItem}
            onEdit={handleEditItem}
            onDelete={setItemPendingDeletion}
            onToggleChecklistItem={toggleChecklistItem}
          />
        ) : (
          <EmptyState searchQuery={searchQuery} onCreateItem={handleCreateItem} />
        )}
      </main>

      <EditorDialog
        isOpen={isDialogOpen}
        onOpenChange={handleEditorDialogOpenChange}
        newItemType={newItemType}
        newItemTitle={newItemTitle}
        newItemContent={newItemContent}
        newItemChecklist={newItemChecklist}
        newItemColor={newItemColor}
        onColorChange={setNewItemColor}
        onTitleChange={setNewItemTitle}
        onContentChange={setNewItemContent}
        onToggleChecklistItem={toggleDraftChecklistItem}
        onChecklistTextChange={updateChecklistItemText}
        onRemoveChecklistItem={removeChecklistItem}
        onAddChecklistItem={addChecklistItem}
        onDiscard={attemptCloseEditor}
        onCommit={handleSaveItem}
      />

      <ExitConfirmDialog
        isOpen={isExitConfirmOpen}
        onOpenChange={setIsExitConfirmOpen}
        onExit={closeEditorImmediately}
      />

      <DeleteConfirmDialog
        item={itemPendingDeletion}
        isOpen={itemPendingDeletion !== null}
        onOpenChange={(open) => {
          if (!open) {
            setItemPendingDeletion(null);
          }
        }}
        onConfirm={() => {
          if (!itemPendingDeletion) {
            return;
          }

          handleDeleteItem(itemPendingDeletion.id);
          setItemPendingDeletion(null);
        }}
      />
    </div>
  );
}
