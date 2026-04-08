import { useState, useCallback, useMemo } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { PresetReview } from '@/lib/sensorTypes'
import { 
  Star, 
  ChatCircle,
  ThumbsUp,
  User,
  PaperPlaneTilt
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface PresetReviewsProps {
  presetId: string
  presetName: string
  reviews?: PresetReview[]
  onReviewAdded?: (review: PresetReview) => void
}

export function PresetReviews({ presetId, presetName, reviews = [], onReviewAdded }: PresetReviewsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [hoverRating, setHoverRating] = useState(0)
  const [allReviews, setAllReviews] = useKV<Record<string, PresetReview[]>>('preset-reviews', {})
  const [helpfulVotes, setHelpfulVotes] = useKV<Record<string, string[]>>('review-helpful-votes', {})

  const presetReviews = useMemo(() => {
    return (allReviews?.[presetId] || []).sort((a, b) => b.createdAt - a.createdAt)
  }, [allReviews, presetId])

  const averageRating = useMemo(() => {
    if (presetReviews.length === 0) return 0
    const sum = presetReviews.reduce((acc, r) => acc + r.rating, 0)
    return sum / presetReviews.length
  }, [presetReviews])

  const ratingDistribution = useMemo(() => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    presetReviews.forEach(r => {
      dist[r.rating as keyof typeof dist]++
    })
    return dist
  }, [presetReviews])

  const handleSubmitReview = useCallback(async () => {
    if (!comment.trim()) {
      toast.error('Please write a review comment')
      return
    }

    const user = await window.spark.user()
    if (!user) return
    
    const newReview: PresetReview = {
      id: `review-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      presetId,
      userId: String(user.id),
      userName: user.login || 'Anonymous',
      rating,
      comment: comment.trim(),
      createdAt: Date.now(),
      helpful: 0
    }

    setAllReviews(current => ({
      ...current,
      [presetId]: [...(current?.[presetId] || []), newReview]
    }))

    if (onReviewAdded) {
      onReviewAdded(newReview)
    }

    toast.success('Review submitted!', {
      icon: <Star size={16} weight="fill" className="text-primary" />
    })

    setComment('')
    setRating(5)
  }, [presetId, rating, comment, setAllReviews, onReviewAdded])

  const handleMarkHelpful = useCallback(async (reviewId: string) => {
    const user = await window.spark.user()
    if (!user) return
    
    const userVotes = helpfulVotes?.[reviewId] || []
    const userId = String(user.id)
    
    if (userVotes.includes(userId)) {
      setHelpfulVotes(current => ({
        ...current,
        [reviewId]: (current?.[reviewId] || []).filter(id => id !== userId)
      }))
      
      setAllReviews(current => ({
        ...current,
        [presetId]: (current?.[presetId] || []).map(r => 
          r.id === reviewId ? { ...r, helpful: Math.max(0, r.helpful - 1) } : r
        )
      }))
    } else {
      setHelpfulVotes(current => ({
        ...current,
        [reviewId]: [...(current?.[reviewId] || []), userId]
      }))
      
      setAllReviews(current => ({
        ...current,
        [presetId]: (current?.[presetId] || []).map(r => 
          r.id === reviewId ? { ...r, helpful: r.helpful + 1 } : r
        )
      }))
      
      toast.success('Marked as helpful')
    }
  }, [presetId, helpfulVotes, setHelpfulVotes, setAllReviews])

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = Date.now()
    const diff = now - timestamp
    
    if (diff < 3600000) {
      return `${Math.floor(diff / 60000)}m ago`
    } else if (diff < 86400000) {
      return `${Math.floor(diff / 3600000)}h ago`
    } else if (diff < 604800000) {
      return `${Math.floor(diff / 86400000)}d ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)} 
        variant="ghost" 
        size="sm"
        className="gap-2"
      >
        <ChatCircle size={16} />
        <span className="flex items-center gap-1">
          <Star size={14} weight="fill" className="text-primary" />
          {averageRating > 0 ? averageRating.toFixed(1) : 'No reviews'}
        </span>
        <span className="text-muted-foreground">({presetReviews.length})</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ChatCircle size={24} weight="duotone" className="text-primary" />
              Reviews for {presetName}
            </DialogTitle>
            <DialogDescription>
              Read reviews from the community or write your own
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="flex items-center gap-8 p-4 bg-muted/30 rounded-lg">
              <div className="text-center">
                <div className="text-4xl font-bold">{averageRating > 0 ? averageRating.toFixed(1) : 'N/A'}</div>
                <div className="flex items-center gap-0.5 mt-1 justify-center">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star 
                      key={i} 
                      size={16} 
                      weight={i <= Math.round(averageRating) ? 'fill' : 'regular'}
                      className={i <= Math.round(averageRating) ? 'text-primary' : 'text-muted-foreground'}
                    />
                  ))}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {presetReviews.length} {presetReviews.length === 1 ? 'review' : 'reviews'}
                </div>
              </div>

              <div className="flex-1 space-y-1">
                {[5, 4, 3, 2, 1].map(stars => (
                  <div key={stars} className="flex items-center gap-2 text-xs">
                    <span className="w-8 flex items-center gap-0.5">
                      {stars} <Star size={10} weight="fill" className="text-primary" />
                    </span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all"
                        style={{ 
                          width: presetReviews.length > 0 
                            ? `${(ratingDistribution[stars as keyof typeof ratingDistribution] / presetReviews.length) * 100}%` 
                            : '0%' 
                        }}
                      />
                    </div>
                    <span className="w-8 text-right text-muted-foreground">
                      {ratingDistribution[stars as keyof typeof ratingDistribution]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm font-semibold mb-2 block">Your Rating</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <button
                        key={i}
                        onClick={() => setRating(i)}
                        onMouseEnter={() => setHoverRating(i)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star 
                          size={28} 
                          weight={i <= (hoverRating || rating) ? 'fill' : 'regular'}
                          className={i <= (hoverRating || rating) ? 'text-primary' : 'text-muted-foreground'}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-muted-foreground">
                      {rating} {rating === 1 ? 'star' : 'stars'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold mb-2 block">Your Review</label>
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with this preset..."
                    rows={4}
                    className="resize-none"
                  />
                </div>

                <Button onClick={handleSubmitReview} className="w-full gap-2">
                  <PaperPlaneTilt size={16} weight="fill" />
                  Submit Review
                </Button>
              </CardContent>
            </Card>

            <div>
              <h3 className="text-sm font-semibold mb-3">Community Reviews</h3>
              <ScrollArea className="h-[300px] pr-4">
                {presetReviews.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <ChatCircle size={48} weight="duotone" className="text-muted-foreground mb-3" />
                    <p className="text-sm text-muted-foreground">
                      No reviews yet. Be the first to review this preset!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {presetReviews.map(review => (
                      <Card key={review.id}>
                        <CardContent className="pt-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                <User size={16} weight="fill" className="text-primary" />
                              </div>
                              <div>
                                <div className="font-semibold text-sm">{review.userName}</div>
                                <div className="text-xs text-muted-foreground">
                                  {formatDate(review.createdAt)}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map(i => (
                                <Star 
                                  key={i} 
                                  size={14} 
                                  weight={i <= review.rating ? 'fill' : 'regular'}
                                  className={i <= review.rating ? 'text-primary' : 'text-muted-foreground'}
                                />
                              ))}
                            </div>
                          </div>

                          <p className="text-sm">{review.comment}</p>

                          <div className="flex items-center gap-2 pt-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-2 h-8 text-xs"
                              onClick={() => handleMarkHelpful(review.id)}
                            >
                              <ThumbsUp 
                                size={14} 
                                weight={(helpfulVotes?.[review.id] || []).includes('current-user') ? 'fill' : 'regular'}
                              />
                              Helpful {review.helpful > 0 && `(${review.helpful})`}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
