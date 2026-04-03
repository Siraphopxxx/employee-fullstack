import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee.service';
import { Employee, DEPARTMENT_COLORS } from '../../../core/models/employee.model';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ButtonModule,
    TagModule,
    DividerModule,
    ConfirmDialogModule,
    ToastModule,
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './employee-detail.html',
  styleUrl: './employee-detail.css',
})
export class EmployeeDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private employeeService = inject(EmployeeService);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  employee = signal<Employee | null>(null);
  notFound = signal(false);

  DEPARTMENT_COLORS = DEPARTMENT_COLORS;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) { this.notFound.set(true); return; }
    
    const empId = parseInt(idParam, 10);
    if (isNaN(empId)) { this.notFound.set(true); return; }

    this.employeeService.getById(empId).subscribe({
      next: (emp) => {
        this.employee.set(emp);
      },
      error: () => {
        this.notFound.set(true);
      }
    });
  }

  getFullName(): string {
    const e = this.employee();
    return e ? `${e.firstName} ${e.lastName}` : '';
  }

  getInitials(): string {
    const e = this.employee();
    return e ? `${e.firstName[0]}${e.lastName[0]}`.toUpperCase() : '';
  }

  getDeptColor(): string {
    const e = this.employee();
    return e ? (DEPARTMENT_COLORS[e.department] ?? '#6366f1') : '#6366f1';
  }

  confirmDelete(): void {
    const emp = this.employee();
    if (!emp) return;
    this.confirmationService.confirm({
      message: `Are you sure you want to remove <strong>${this.getFullName()}</strong>?`,
      header: 'Delete Employee',
      icon: 'pi pi-trash',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.employeeService.delete(emp.id).subscribe({
          next: () => {
            this.router.navigate(['/employees']);
          },
          error: (err) => {
            console.error('Delete failed', err);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Could not delete employee.',
              life: 3000,
            });
          }
        });
      },
    });
  }
}
