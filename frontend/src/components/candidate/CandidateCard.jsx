import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Phone, MapPin, Eye, Edit, Trash2 } from "lucide-react"
import { phoneMask } from "@/utils/masks"

export function CandidateCard({ candidate, onView, onEdit, onDelete }) {
  const hasFile = Boolean(candidate.fileName)

  return (
    <Card className="hover:shadow-md hover:shadow-primary/30 transition-all border-2 border-primary/20 hover:border-primary/50 bg-gradient-to-br from-background to-primary/5">
      <CardHeader className="bg-gradient-to-r from-primary/10 via-purple-500/10 to-primary/5">
        <div className="flex items-start justify-between gap-2">

          <div className="flex-1 min-w-0">
            <CardTitle className="truncate text-foreground">
              {candidate.name || "Sem nome"}
            </CardTitle>

            {candidate.email && (
              <CardDescription className="truncate text-muted-foreground">
                {candidate.email}
              </CardDescription>
            )}
          </div>

          {hasFile && (
            <div className="p-2 rounded-md bg-primary/20 border border-primary/30">
              <FileText className="w-5 h-5 text-primary flex-shrink-0" />
            </div>
          )}

        </div>
      </CardHeader>

      <CardContent>

        <div className="space-y-2 text-sm">

          {candidate.phoneNumber && (
            <div className="flex items-center gap-2 text-foreground">
              <Phone className="w-4 h-4 text-primary" />
              <span>{phoneMask(candidate.phoneNumber)}</span>
            </div>
          )}

          {(candidate.city || candidate.state) && (
            <div className="flex items-center gap-2 text-foreground">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="truncate">
                {[candidate.city, candidate.state].filter(Boolean).join(", ")}
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-4 mt-4 border-t border-primary/20">

          <Button
            variant="outline"
            size="sm"
            className="flex-1 cursor-pointer border-primary/30 hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all duration-200"
            onClick={onView}
          >
            <Eye className="w-4 h-4 mr-1" />
            Ver
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="flex-1 cursor-pointer border-primary/30 hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all duration-200"
            onClick={onEdit}
          >
            <Edit className="w-4 h-4 mr-1" />
            Editar
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer text-destructive border-destructive/50 hover:bg-destructive/10 hover:text-destructive hover:border-destructive transition-all duration-200"
            onClick={onDelete}
          >
            <Trash2 className="w-4 h-4" />
          </Button>

        </div>

      </CardContent>
    </Card>
  )
}
