import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { EmployeeService } from '../../../core/services/employee.service';
import { Employee, DEPARTMENTS, Department, EmployeeStatus } from '../../../core/models/employee.model';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { DividerModule } from 'primeng/divider';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    TextareaModule,
    ToastModule,
    DividerModule,
  ],
  providers: [MessageService],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css',
})
export class EmployeeFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private employeeService = inject(EmployeeService);
  private messageService = inject(MessageService);
  private http = inject(HttpClient);

  isEditMode = signal(false);
  employeeId = signal<number | null>(null);
  loading = signal(false);

  departmentOptions = DEPARTMENTS.map((d) => ({ label: d, value: d }));

  statusOptions = [
    { label: 'Active', value: 'active' as EmployeeStatus },
    { label: 'Inactive', value: 'inactive' as EmployeeStatus },
  ];

  form = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    department: [null as Department | null, [Validators.required]],
    position: ['', [Validators.required]],
    status: ['active' as EmployeeStatus, [Validators.required]],
    joinDate: [null as Date | null, [Validators.required]],
    bio: [''],
    avatar: [''],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const parsedId = parseInt(idParam, 10);
      if (!isNaN(parsedId)) {
        this.isEditMode.set(true);
        this.employeeId.set(parsedId);
        this.employeeService.getById(parsedId).subscribe({
          next: (emp) => {
            if (emp) {
              this.form.patchValue({
                firstName: emp.firstName,
                lastName: emp.lastName,
                email: emp.email,
                phone: emp.phone,
                department: emp.department,
                position: emp.position,
                status: emp.status,
                joinDate: new Date(emp.joinDate),
                bio: emp.bio ?? '',
                avatar: emp.avatar ?? '',
              });
            }
          }
        });
      }
    }
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const v = this.form.value;
    const data = {
      firstName: v.firstName!,
      lastName: v.lastName!,
      email: v.email!,
      phone: v.phone!,
      department: v.department!,
      position: v.position!,
      status: v.status!,
      joinDate: (v.joinDate as Date).toISOString().split('T')[0],
      bio: v.bio ?? '',
      avatar: v.avatar ?? '',
    };

    const finalizeAndNavigate = () => {
      this.loading.set(false);
      setTimeout(() => this.router.navigate(['/employees']), 800);
    };

    if (this.isEditMode() && this.employeeId()) {
      this.employeeService.update(this.employeeId()!, data).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Updated',
            detail: `${data.firstName} ${data.lastName} has been updated.`,
          });
          finalizeAndNavigate();
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.employeeService.create(data).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Created',
            detail: `${data.firstName} ${data.lastName} has been added.`,
          });
          finalizeAndNavigate();
        },
        error: () => this.loading.set(false)
      });
    }
  }

  isUploading = signal(false);

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const formData = new FormData();
      formData.append('file', file);
      
      this.isUploading.set(true);
      this.http.post<{url: string}>('http://localhost:3000/api/upload', formData).subscribe({
        next: (res) => {
          this.form.patchValue({ avatar: res.url });
          this.isUploading.set(false);
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Avatar uploaded' });
        },
        error: () => {
          this.isUploading.set(false);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Upload failed' });
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/employees']);
  }
}
