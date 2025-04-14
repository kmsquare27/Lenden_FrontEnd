import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-complainform',
  templateUrl: './complainform.component.html',
  styleUrls: ['./complainform.component.scss'],
})
export class ComplainformComponent {
  ticketForm: FormGroup;
  uploadedFile: File | null = null;
  filePreview: string | null = null;

  services = ['Add Money', 'Withdraw', 'Send Money'];
  problems = ['Fraud case', 'Transaction Failed', 'Wrong Amount'];

  constructor(private fb: FormBuilder) {
    this.ticketForm = this.fb.group({
      service: ['', Validators.required],
      transactionId: [''],
      problemType: ['', Validators.required],
      file: [null, Validators.required],
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.uploadedFile = file;
      this.ticketForm.patchValue({ file: file });
      const reader = new FileReader();
      reader.onload = () => {
        this.filePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    console.log('submitting form data');

    // if (this.ticketForm.valid && this.uploadedFile) {
    //   const formData = new FormData();
    //   formData.append('service', this.ticketForm.get('service')?.value);
    //   formData.append('transactionId', this.ticketForm.get('transactionId')?.value);
    //   formData.append('problemType', this.ticketForm.get('problemType')?.value);
    //   formData.append('file', this.uploadedFile);

    //   this.http.post('/api/submit-ticket', formData).subscribe(response => {
    //     console.log('Form submitted:', response);
    //   });
    // }
  }

  removeFile() {
    this.uploadedFile = null;
    this.filePreview = null;
    this.ticketForm.patchValue({ file: null });
  }
}
