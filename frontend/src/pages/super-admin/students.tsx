import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSuperAdminStore } from "./store";
import {
  Users,
  Search,
  Filter,
  Ban,
  UserX,
  Eye,
  GraduationCap,
  CheckCircle,
  AlertTriangle,
  XCircle,
  RotateCcw
} from "lucide-react";

export default function Students() {
  const { 
    students, 
    suspendStudent, 
    banStudent, 
    reinstateStudent 
  } = useSuperAdminStore();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'suspend' | 'ban' | 'reinstate' | null;
    studentId: string | null;
  }>({ open: false, type: null, studentId: null });

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeStudents = students.filter(s => s.status === 'active').length;
  const suspendedStudents = students.filter(s => s.status === 'suspended').length;
  const bannedStudents = students.filter(s => s.status === 'banned').length;

  const handleAction = (type: 'suspend' | 'ban' | 'reinstate', studentId: string) => {
    setActionDialog({ open: true, type, studentId });
  };

  const confirmAction = () => {
    if (!actionDialog.studentId || !actionDialog.type) return;

    switch (actionDialog.type) {
      case 'suspend':
        suspendStudent(actionDialog.studentId);
        break;
      case 'ban':
        banStudent(actionDialog.studentId);
        break;
      case 'reinstate':
        reinstateStudent(actionDialog.studentId);
        break;
    }

    setActionDialog({ open: false, type: null, studentId: null });
  };

  const getActionText = () => {
    switch (actionDialog.type) {
      case 'suspend': return 'suspend';
      case 'ban': return 'ban';
      case 'reinstate': return 'reinstate';
      default: return '';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return CheckCircle;
      case 'suspended': return AlertTriangle;
      case 'banned': return XCircle;
      default: return CheckCircle;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'suspended': return 'secondary';
      case 'banned': return 'destructive';
      default: return 'default';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="h-8 w-8 text-primary" />
            Students
          </h1>
          <p className="text-muted-foreground">Monitor and manage student accounts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">{students.length}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold">{activeStudents}</p>
              </div>
              <GraduationCap className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Suspended</p>
                <p className="text-2xl font-bold">{suspendedStudents}</p>
              </div>
              <Ban className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Banned</p>
                <p className="text-2xl font-bold">{bannedStudents}</p>
              </div>
              <UserX className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Student Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredStudents.map((student) => {
              const StatusIcon = getStatusIcon(student.status);
              return (
                <div key={student.id} className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{student.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {student.email} • {student.department} • Year {student.year}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-sm font-medium">{student.eventsAttended}</p>
                      <p className="text-xs text-muted-foreground">Events</p>
                    </div>
                    
                    <Badge variant={getStatusColor(student.status)} className="gap-1">
                      <StatusIcon className="h-3 w-3" />
                      {student.status}
                    </Badge>
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setSelectedStudent(student.id)}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      
                      {student.status === 'active' && (
                        <>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleAction('suspend', student.id)}
                          >
                            <Ban className="h-3 w-3" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleAction('ban', student.id)}
                          >
                            <UserX className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                      
                      {student.status === 'suspended' && (
                        <>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleAction('reinstate', student.id)}
                          >
                            <RotateCcw className="h-3 w-3" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleAction('ban', student.id)}
                          >
                            <UserX className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                      
                      {student.status === 'banned' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleAction('reinstate', student.id)}
                        >
                          <RotateCcw className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog({ ...actionDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>
              Are you sure you want to {getActionText()} this student? 
              {actionDialog.type === 'ban' && ' This is a serious action that will prevent the student from accessing the platform.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setActionDialog({ open: false, type: null, studentId: null })}
            >
              Cancel
            </Button>
            <Button 
              variant={actionDialog.type === 'ban' ? 'destructive' : 'default'}
              onClick={confirmAction}
            >
              {getActionText()}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}