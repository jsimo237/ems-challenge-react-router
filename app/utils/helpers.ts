 export function formatAmount (salary: number , options = {
     style: 'currency',
     currency: 'USD'
 } as any): string  {
    return new Intl.NumberFormat('en-US', options).format(salary);
}

export function formatDate (dateString: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
}

 // Calculate age from date of birth
 export function calculateAge (birthDate: string | null)  {
     if (!birthDate) return null;
     const today = new Date();
     const birth = new Date(birthDate);
     let age = today.getFullYear() - birth.getFullYear();
     const monthDiff = today.getMonth() - birth.getMonth();
     if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
         age--;
     }
     return age;
 }