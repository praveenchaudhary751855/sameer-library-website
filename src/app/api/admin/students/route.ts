
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const user = await getCurrentUser();
        if (!user || (user.role !== "ADMIN" && user.role !== "OWNER")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const students = await prisma.user.findMany({
            where: { role: "STUDENT" },
            orderBy: { createdAt: "desc" },
            include: {
                _count: {
                    select: { bookings: true }
                }
            }
        });

        const formattedStudents = students.map(s => ({
            id: s.id,
            name: s.name,
            email: s.email,
            phone: s.phone,
            photo: s.profilePhoto, // Assuming URL or null
            college: s.college,
            course: s.course,
            joinedDate: s.createdAt,
            status: s.status,
            activePlan: "None", // Placeholder, would need more complex query to find active plan
            lastActive: s.updatedAt, // Placeholder for last activity
            totalBookings: s._count.bookings
        }));

        return NextResponse.json({ students: formattedStudents });
    } catch (error) {
        console.error("Get students error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
