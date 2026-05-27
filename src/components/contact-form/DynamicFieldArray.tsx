import type { ReactNode } from 'react'
import type { Control, FieldArray, FieldArrayPath, FieldValues } from 'react-hook-form'
import { useFieldArray } from 'react-hook-form'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface DynamicFieldArrayProps<
  TFieldValues extends FieldValues,
  TFieldArrayName extends FieldArrayPath<TFieldValues>
> {
  control: Control<TFieldValues>
  name: TFieldArrayName
  itemDefault: FieldArray<TFieldValues, TFieldArrayName>
  addLabel: string
  renderItem: (props: {
    index: number
    remove: (index: number) => void
    totalCount: number
  }) => ReactNode
}

export function DynamicFieldArray<
  TFieldValues extends FieldValues,
  TFieldArrayName extends FieldArrayPath<TFieldValues>
>({
  control,
  name,
  itemDefault,
  addLabel,
  renderItem,
}: DynamicFieldArrayProps<TFieldValues, TFieldArrayName>) {
  const { fields, append, remove } = useFieldArray({ control, name })

  return (
    <div className="space-y-3">
      {fields.map((field, index) => (
        <div key={field.id}>{renderItem({ index, remove, totalCount: fields.length })}</div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => append(itemDefault)} className="w-full">
        <Plus className="h-3.5 w-3.5" />
        {addLabel}
      </Button>
    </div>
  )
}
