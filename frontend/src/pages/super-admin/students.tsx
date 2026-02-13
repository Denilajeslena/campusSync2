import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, ArrowLeft } from "lucide-react";

/* ---------------- TYPES ---------------- */

interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  year: number;
  registerNo: string;
}

interface Club {
  id: string;
  name: string;
  students: Student[];
}

/* ---------------- DUMMY DATA ---------------- */

const clubs: Club[] = [
  {
    id: "kala",
    name: "KALA CLUB",
    students: [
      { id: "k1", name: "Nitharshana P S", email: "nitharshana@college.edu", department: "Computer Science", year: 2, registerNo: "URK25CS9059" },
      { id: "k2", name: "Denila Jeslena W", email: "denila@college.edu", department: "Electronics", year: 1, registerNo: "URK25EC9041" },
      { id: "k3", name: "Divya T", email: "divya@college.edu", department: "Mechanical", year: 3, registerNo: "URK25ME9032" },
      { id: "k4", name: "Shalini Joy", email: "shalini@college.edu", department: "Civil", year: 4, registerNo: "URK25CV9078" },
      { id: "k5", name: "Jasona", email: "jasona@college.edu", department: "IT", year: 2, registerNo: "URK25IT9064" }
    ]
  },
  {
    id: "nature",
    name: "NATURE CLUB",
    students: [
      { id: "n1", name: "John Peter", email: "john@college.edu", department: "Computer Science", year: 1, registerNo: "URK25CS9001" },
      { id: "n2", name: "Priya Das", email: "priya@college.edu", department: "Electronics", year: 2, registerNo: "URK25EC9002" },
      { id: "n3", name: "Aravind S", email: "aravind@college.edu", department: "Mechanical", year: 3, registerNo: "URK25ME9003" },
      { id: "n4", name: "Lincy Paul", email: "lincy@college.edu", department: "Civil", year: 2, registerNo: "URK25CV9004" },
      { id: "n5", name: "Joseph Raj", email: "joseph@college.edu", department: "IT", year: 4, registerNo: "URK25IT9005" }
    ]
  },
  {
    id: "photo",
    name: "PHOTOGRAPHY CLUB",
    students: [
      { id: "p1", name: "Vikram R", email: "vikram@college.edu", department: "Computer Science", year: 2, registerNo: "URK25CS9011" },
      { id: "p2", name: "Nisha K", email: "nisha@college.edu", department: "Electronics", year: 3, registerNo: "URK25EC9012" },
      { id: "p3", name: "Daniel T", email: "daniel@college.edu", department: "Mechanical", year: 1, registerNo: "URK25ME9013" },
      { id: "p4", name: "Asha V", email: "asha@college.edu", department: "Civil", year: 4, registerNo: "URK25CV9014" },
      { id: "p5", name: "Kevin M", email: "kevin@college.edu", department: "IT", year: 2, registerNo: "URK25IT9015" }
    ]
  },
  {
    id: "rotaract",
    name: "ROTARACT CLUB",
    students: [
      { id: "r1", name: "Karthik N", email: "karthik@college.edu", department: "Computer Science", year: 3, registerNo: "URK25CS9021" },
      { id: "r2", name: "Anjali R", email: "anjali@college.edu", department: "Electronics", year: 1, registerNo: "URK25EC9022" },
      { id: "r3", name: "Mithun P", email: "mithun@college.edu", department: "Mechanical", year: 4, registerNo: "URK25ME9023" },
      { id: "r4", name: "Riya Thomas", email: "riya@college.edu", department: "Civil", year: 2, registerNo: "URK25CV9024" },
      { id: "r5", name: "Sam J", email: "sam@college.edu", department: "IT", year: 3, registerNo: "URK25IT9025" }
    ]
  },
  {
    id: "nss",
    name: "NSS",
    students: [
      { id: "s1", name: "Ajay Kumar", email: "ajay@college.edu", department: "Computer Science", year: 4, registerNo: "URK25CS9031" },
      { id: "s2", name: "Divya L", email: "divya@college.edu", department: "Electronics", year: 2, registerNo: "URK25EC9032" },
      { id: "s3", name: "Hari M", email: "hari@college.edu", department: "Mechanical", year: 1, registerNo: "URK25ME9033" },
      { id: "s4", name: "Christy P", email: "christy@college.edu", department: "Civil", year: 3, registerNo: "URK25CV9034" },
      { id: "s5", name: "Vinay S", email: "vinay@college.edu", department: "IT", year: 2, registerNo: "URK25IT9035" }
    ]
  },
  {
    id: "music",
    name: "MUSIC CLUB",
    students: [
      { id: "m1", name: "Rahul S", email: "rahul@college.edu", department: "Computer Science", year: 2, registerNo: "URK25CS9041" },
      { id: "m2", name: "Aparna T", email: "aparna@college.edu", department: "Electronics", year: 3, registerNo: "URK25EC9042" },
      { id: "m3", name: "Tony K", email: "tony@college.edu", department: "Mechanical", year: 1, registerNo: "URK25ME9043" },
      { id: "m4", name: "Sreya M", email: "sreya@college.edu", department: "Civil", year: 4, registerNo: "URK25CV9044" },
      { id: "m5", name: "Alan P", email: "alan@college.edu", department: "IT", year: 3, registerNo: "URK25IT9045" }
    ]
  }
];

/* ---------------- COMPONENT ---------------- */

export default function Students() {
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);
  
  console.log("✅ NEW Students component loaded with CLUB DATA");

  return (
    <div className="p-6 space-y-6">

      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Users className="h-8 w-8 text-primary" />
          Students (NEW VERSION)
        </h1>
        <p className="text-muted-foreground">
          View students by club
        </p>
      </div>

      {/* CLUB LIST VIEW */}
      {!selectedClub && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {clubs.map((club) => (
            <Card
              key={club.id}
              className="glass-card cursor-pointer hover:scale-105 transition-all"
              onClick={() => setSelectedClub(club)}
            >
              <CardContent className="p-6 text-center space-y-3">
                <Users className="h-10 w-10 mx-auto text-primary" />
                <h2 className="text-lg font-semibold">{club.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {club.students.length} Members
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* STUDENT LIST VIEW */}
      {selectedClub && (
        <>
          <Button
            variant="outline"
            onClick={() => setSelectedClub(null)}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Clubs
          </Button>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>{selectedClub.name} - Members</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {selectedClub.students.map((student) => (
                  <div
                    key={student.id}
                    className="p-4 border border-border rounded-lg"
                  >
                    <h3 className="font-semibold text-lg">
                      {student.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      College ID: {student.email}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Register No: {student.registerNo}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Department: {student.department}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Year: {student.year}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
