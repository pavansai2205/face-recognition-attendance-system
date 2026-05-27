import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../lib/auth";
import { PrismaClient } from "@prisma/client";
import { redirect } from "next/navigation";
import Link from 'next/link';
import { ArrowLeft, GraduationCap, Trophy, Target } from 'lucide-react';

const prisma = new PrismaClient();

export default async function StudentMarks() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'student') {
    redirect('/student/login');
  }

  const student = await prisma.student.findUnique({
    where: { roll_no: session.user.roll_no },
    include: {
      marks: true,
      course: true
    }
  });

  if (!student) return <div>Data not found</div>;

  const subjects = ['DSA', 'CN', 'CD', 'OOP', 'AI', 'TOC'];
  const categories = ['CA', 'Mid term', 'End term', 'Attendance'];

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <Link href="/student/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ background: 'rgba(99, 102, 241, 0.2)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
           <GraduationCap size={40} color="var(--primary)" />
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>Academic Performance</h1>
        <p style={{ color: 'var(--text-muted)' }}>Progress report and current grades for {student.name}.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {subjects.map(sub => {
           return (
            <div key={sub} className="glass-panel" style={{ padding: '1.5rem' }}>
               <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--primary)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>{sub}</h3>
               <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                 {categories.map(category => {
                    const label = `${sub}-${category}`;
                    const mark = student.marks.find(m => m.label === label);
                    const score = mark?.score || 0;
                    const percent = Math.round((score / 100) * 100);

                    return (
                        <div key={category} className="glass-panel stat-card" style={{ padding: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                            <span className="stat-label" style={{ fontSize: '0.85rem' }}>{category}</span>
                            {score >= 80 ? <Trophy size={16} color="var(--warning)" /> : <Target size={16} color="var(--primary)" />}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                            <div className="stat-value" style={{ fontSize: '1.5rem' }}>{score}</div>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>/ 100</span>
                          </div>
                          <div className="progress-container" style={{ margin: '10px 0', height: '4px' }}>
                            <div className="progress-bar" style={{ 
                              width: `${percent}%`,
                              background: score >= 40 ? 'linear-gradient(to right, var(--primary), var(--secondary))' : 'var(--danger)'
                            }}></div>
                          </div>
                          <div style={{ fontSize: '0.75rem', fontWeight: '600', color: score >= 40 ? 'var(--success)' : 'var(--danger)' }}>
                            {score >= 40 ? 'Passing' : 'Below Threshold'}
                          </div>
                        </div>
                    );
                 })}
               </div>
            </div>
           );
        })}
      </div>
    </div>
  );
}
