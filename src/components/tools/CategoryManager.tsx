import { useState, useCallback } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { PresetCategory } from '@/lib/sensorTypes'
import { 
  Folders, 
  Plus, 
  Trash, 
  PencilSimple,
  X,
  Check,
  FolderOpen,
  Palette,
  IconContext
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import * as PhosphorIcons from '@phosphor-icons/react'

const PRESET_COLORS = [
  { name: 'Neon Green', value: 'oklch(0.75 0.15 75)' },
  { name: 'Electric Blue', value: 'oklch(0.70 0.15 220)' },
  { name: 'Deep Purple', value: 'oklch(0.65 0.15 290)' },
  { name: 'Hot Pink', value: 'oklch(0.70 0.20 340)' },
  { name: 'Cyber Orange', value: 'oklch(0.75 0.18 50)' },
  { name: 'Laser Red', value: 'oklch(0.65 0.22 25)' },
  { name: 'Mint', value: 'oklch(0.75 0.12 150)' },
  { name: 'Gold', value: 'oklch(0.78 0.15 85)' },
  { name: 'Teal', value: 'oklch(0.70 0.14 180)' },
  { name: 'Amber', value: 'oklch(0.72 0.16 65)' },
]

const ICON_OPTIONS = [
  'Folders', 'FolderOpen', 'Archive', 'BookBookmark', 'Briefcase', 
  'CircuitCpu', 'Cpu', 'Database', 'FileText', 'FolderStar',
  'GitBranch', 'Grid', 'Hash', 'Hierarchy', 'Kanban',
  'Package', 'Puzzle', 'Rocket', 'Stack', 'Tag',
  'Target', 'TreeStructure', 'Vault', 'Wrench', 'Atom',
  'Radar', 'Broadcast', 'Lightning', 'Sparkle', 'Star'
]

interface CategoryManagerProps {
  trigger?: React.ReactNode
}

export function CategoryManager({ trigger }: CategoryManagerProps) {
  const [categories, setCategories] = useKV<PresetCategory[]>('preset-categories', [])
  const [isOpen, setIsOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<PresetCategory | null>(null)
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [selectedIcon, setSelectedIcon] = useState('Folders')
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0].value)
  const [isEditing, setIsEditing] = useState(false)

  const resetForm = useCallback(() => {
    setCategoryName('')
    setCategoryDescription('')
    setSelectedIcon('Folders')
    setSelectedColor(PRESET_COLORS[0].value)
    setEditingCategory(null)
    setIsEditing(false)
  }, [])

  const handleOpenDialog = useCallback(() => {
    resetForm()
    setIsOpen(true)
  }, [resetForm])

  const handleEditCategory = useCallback((category: PresetCategory) => {
    setEditingCategory(category)
    setCategoryName(category.name)
    setCategoryDescription(category.description)
    setSelectedIcon(category.icon)
    setSelectedColor(category.color)
    setIsEditing(true)
  }, [])

  const handleCreateCategory = useCallback(() => {
    if (!categoryName.trim()) {
      toast.error('Please enter a category name')
      return
    }

    if (isEditing && editingCategory) {
      setCategories(current => 
        (current || []).map(cat => 
          cat.id === editingCategory.id 
            ? {
                ...cat,
                name: categoryName,
                description: categoryDescription,
                icon: selectedIcon,
                color: selectedColor
              }
            : cat
        )
      )
      toast.success(`Updated category: ${categoryName}`)
    } else {
      const newCategory: PresetCategory = {
        id: `category-${Date.now()}`,
        name: categoryName,
        description: categoryDescription,
        icon: selectedIcon,
        color: selectedColor
      }

      setCategories(current => [...(current || []), newCategory])
      toast.success(`Created category: ${categoryName}`)
    }

    resetForm()
  }, [categoryName, categoryDescription, selectedIcon, selectedColor, isEditing, editingCategory, setCategories, resetForm])

  const handleDeleteCategory = useCallback((categoryId: string) => {
    const category = (categories || []).find(c => c.id === categoryId)
    setCategories(current => (current || []).filter(cat => cat.id !== categoryId))
    toast.success(`Deleted category: ${category?.name}`)
  }, [categories, setCategories])

  const renderIcon = (iconName: string, className?: string) => {
    const IconComponent = (PhosphorIcons as any)[iconName]
    if (!IconComponent) return <Folders className={className} />
    return <IconComponent className={className} weight="duotone" />
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button onClick={handleOpenDialog} size="sm" variant="outline">
            <Folders size={16} className="mr-2" />
            Manage Categories
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Folders size={24} weight="duotone" className="text-primary" />
            Category Manager
          </DialogTitle>
          <DialogDescription>
            Organize your presets with custom categories, icons, and colors
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-6 flex-1 overflow-hidden">
          <div className="space-y-4 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Your Categories
              </h3>
              <Badge variant="secondary" className="font-mono">
                {(categories || []).length}
              </Badge>
            </div>

            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-2">
                {(categories || []).length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <FolderOpen size={48} weight="duotone" className="text-muted-foreground mb-3" />
                      <p className="text-sm text-muted-foreground text-center">
                        No categories yet.<br />Create one to get started.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  (categories || []).map(category => (
                    <Card 
                      key={category.id}
                      className="group hover:border-primary/50 transition-colors cursor-pointer"
                      style={{ borderLeftColor: category.color, borderLeftWidth: '3px' }}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 flex-1">
                            <div 
                              className="w-10 h-10 rounded-sm flex items-center justify-center"
                              style={{ backgroundColor: `${category.color}20`, color: category.color }}
                            >
                              {renderIcon(category.icon, 'w-5 h-5')}
                            </div>
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-base truncate">
                                {category.name}
                              </CardTitle>
                              {category.description && (
                                <CardDescription className="text-xs truncate">
                                  {category.description}
                                </CardDescription>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0"
                              onClick={() => handleEditCategory(category)}
                            >
                              <PencilSimple size={16} />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 hover:bg-destructive/20 hover:text-destructive"
                              onClick={() => handleDeleteCategory(category.id)}
                            >
                              <Trash size={16} />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          <div className="space-y-4 border-l border-border pl-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {isEditing ? 'Edit Category' : 'New Category'}
              </h3>
              {isEditing && (
                <Button size="sm" variant="ghost" onClick={resetForm}>
                  <X size={16} className="mr-1" />
                  Cancel
                </Button>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category-name">Category Name</Label>
                <Input
                  id="category-name"
                  placeholder="e.g., Paranormal, Scientific, Field Work"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category-description">Description (Optional)</Label>
                <Textarea
                  id="category-description"
                  placeholder="Brief description of this category..."
                  value={categoryDescription}
                  onChange={(e) => setCategoryDescription(e.target.value)}
                  rows={2}
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Palette size={16} />
                  Color
                </Label>
                <div className="grid grid-cols-5 gap-2">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color.name}
                      className="group relative h-10 rounded-sm border-2 transition-all hover:scale-110"
                      style={{ 
                        backgroundColor: color.value,
                        borderColor: selectedColor === color.value ? 'white' : 'transparent'
                      }}
                      onClick={() => setSelectedColor(color.value)}
                      title={color.name}
                    >
                      {selectedColor === color.value && (
                        <Check 
                          size={20} 
                          weight="bold" 
                          className="absolute inset-0 m-auto text-black/80"
                        />
                      )}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Selected: {PRESET_COLORS.find(c => c.value === selectedColor)?.name}
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Icon</Label>
                <ScrollArea className="h-48 border rounded-sm p-2">
                  <div className="grid grid-cols-6 gap-1">
                    {ICON_OPTIONS.map(iconName => (
                      <button
                        key={iconName}
                        className="h-10 w-10 flex items-center justify-center rounded-sm border-2 transition-all hover:scale-110 hover:border-primary"
                        style={{
                          borderColor: selectedIcon === iconName ? selectedColor : 'transparent',
                          backgroundColor: selectedIcon === iconName ? `${selectedColor}20` : 'transparent'
                        }}
                        onClick={() => setSelectedIcon(iconName)}
                        title={iconName}
                      >
                        {renderIcon(iconName, 'w-5 h-5')}
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Preview</Label>
                <Card 
                  className="border-2"
                  style={{ borderLeftColor: selectedColor, borderLeftWidth: '3px' }}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-sm flex items-center justify-center"
                        style={{ backgroundColor: `${selectedColor}20`, color: selectedColor }}
                      >
                        {renderIcon(selectedIcon, 'w-5 h-5')}
                      </div>
                      <div>
                        <CardTitle className="text-base">
                          {categoryName || 'Category Name'}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {categoryDescription || 'Category description'}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Close
          </Button>
          <Button onClick={handleCreateCategory} className="gap-2">
            {isEditing ? (
              <>
                <Check size={16} />
                Update Category
              </>
            ) : (
              <>
                <Plus size={16} />
                Create Category
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
