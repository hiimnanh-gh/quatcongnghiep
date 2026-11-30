import { useState } from 'react';
import { Plus } from 'lucide-react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Button } from '@/components/ui/button';
import { VentilationStageCard } from '@/features/automation/components/stages/VentilationStageCard';
import { VentilationStageChart } from '@/features/automation/components/stages/VentilationStageChart';
import { VentilationStageEditor } from '@/features/automation/components/stages/VentilationStageEditor';

/**
 * Ventilation stage management section combining chart overview, cards, and editor dialog.
 */
export function VentilationStageList({
  stageItems = [],
  barns = [],
  fans = [],
  canManage = false,
  isMutating = false,
  onSaveStage,
}) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingStage, setEditingStage] = useState(null);

  const barnMap = new Map(barns.map((b) => [b.id, b]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-text-secondary text-sm">
          Quản lý các cấp độ thông gió mô phỏng theo dải nhiệt độ và chính sách thông gió tối thiểu.
        </p>
        {canManage && (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingStage(null);
              setEditorOpen(true);
            }}
            leadingIcon={<Plus className="h-4 w-4" />}
          >
            Thêm cấp độ
          </Button>
        )}
      </div>

      {stageItems.length > 0 && <VentilationStageChart stageItems={stageItems} />}

      {stageItems.length === 0 ? (
        <EmptyState
          title="Chưa có cấp độ thông gió"
          description="Thêm cấp độ thông gió mô phỏng để cấu hình quạt theo nhiệt độ."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {stageItems.map((item) => (
            <VentilationStageCard
              key={item.stage.id}
              item={item}
              barn={barnMap.get(item.stage.barnId)}
              canManage={canManage}
              onEdit={(stage) => {
                setEditingStage(stage);
                setEditorOpen(true);
              }}
            />
          ))}
        </div>
      )}

      <VentilationStageEditor
        open={editorOpen}
        onOpenChange={setEditorOpen}
        initialStage={editingStage}
        barns={barns}
        fans={fans}
        isSubmitting={isMutating}
        onSubmit={async (stageInput) => {
          await onSaveStage?.(stageInput);
          setEditorOpen(false);
        }}
      />
    </div>
  );
}
