import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { switchMap } from 'rxjs/operators';
import { EmployeeService } from '../../../core/services/employee.service';
import { Employee, Department, EmployeeStatus, DEPARTMENTS, DEPARTMENT_COLORS } from '../../../core/models/employee.model';

// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { PaginatorModule } from 'primeng/paginator';
import { ConfirmationService, MessageService } from 'primeng/api';


type ViewMode = 'table' | 'grid';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    TagModule,
    AvatarModule,
    ConfirmDialogModule,
    ToastModule,
    TooltipModule,
    PaginatorModule,

  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css',
})
export class EmployeeListComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);
  protected router = inject(Router);

  viewMode = signal<ViewMode>('table');
  searchQuery = signal('');
  selectedDepartment = signal<Department | null>(null);
  selectedStatus = signal<EmployeeStatus | null>(null);

  departmentOptions = [
    { label: 'All Departments', value: null },
    ...DEPARTMENTS.map((d) => ({ label: d, value: d })),
  ];

  statusOptions = [
    { label: 'All Status', value: null },
    { label: 'Active', value: 'active' as EmployeeStatus },
    { label: 'Inactive', value: 'inactive' as EmployeeStatus },
  ];

  page = signal(1);
  limit = signal(10);

  private refreshTrigger = signal(0);

  private filterOptions = computed(() => ({
    query: this.searchQuery(),
    department: this.selectedDepartment(),
    status: this.selectedStatus(),
    page: this.page(),
    limit: this.limit(),
    _refresh: this.refreshTrigger(),
  }));

  paginatedData = toSignal(
    toObservable(this.filterOptions).pipe(
      switchMap(opts => this.employeeService.searchAndFilter({
        query: opts.query,
        department: opts.department,
        status: opts.status,
        page: opts.page,
        limit: opts.limit
      }))
    ),
    { initialValue: { data: [], total: 0, page: 1, limit: 10, totalPages: 0 } }
  );

  employees = computed(() => this.paginatedData().data);
  filteredCount = computed(() => this.employees().length);
  totalCount = computed(() => this.paginatedData().total);

  DEPARTMENT_COLORS = DEPARTMENT_COLORS;

  ngOnInit(): void {}

  setView(mode: ViewMode): void {
    this.viewMode.set(mode);
  }

  onSearch(value: string): void {
    this.searchQuery.set(value);
    this.page.set(1);
  }

  onFilterChange(): void {
    this.page.set(1);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedDepartment.set(null);
    this.selectedStatus.set(null);
    this.page.set(1);
  }

  onPageChange(event: any): void {
    // PrimeNG Paginator returns event.page which is 0-indexed, we use 1-indexed in backend
    this.page.set(event.page + 1);
    this.limit.set(event.rows);
  }

  hasActiveFilters = computed(() =>
    !!this.searchQuery() || !!this.selectedDepartment() || !!this.selectedStatus()
  );

  getFullName(emp: Employee): string {
    return `${emp.firstName} ${emp.lastName}`;
  }

  getInitials(emp: Employee): string {
    return `${emp.firstName[0]}${emp.lastName[0]}`.toUpperCase();
  }

  confirmDelete(emp: Employee): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to remove <strong>${this.getFullName(emp)}</strong>?`,
      header: 'Delete Employee',
      icon: 'pi pi-trash',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.employeeService.delete(emp.id).subscribe({
          next: () => {
            this.refreshTrigger.update(v => v + 1);
            this.messageService.add({
              severity: 'success',
              summary: 'Deleted',
              detail: `${this.getFullName(emp)} has been removed.`,
              life: 3000,
            });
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

  getDeptColor(dept: Department): string {
    return DEPARTMENT_COLORS[dept] ?? '#6366f1';
  }
}
