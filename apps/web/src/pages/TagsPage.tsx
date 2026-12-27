import { AppShell } from '../components/AppShell';
import { TagManager } from '../features/tags/components/TagManager';
import { useTags } from '../features/tags/hooks/use-tags';

export function TagsPage() {
  const tags = useTags();
  const availableTags = tags.state.status === 'ready' ? tags.state.tags : [];

  return (
    <AppShell title="Manage tags" tags={availableTags}>
      <TagManager
        state={tags.state}
        onCreate={tags.create}
        onRename={tags.rename}
        onDelete={tags.remove}
        onRetry={tags.reload}
      />
    </AppShell>
  );
}
