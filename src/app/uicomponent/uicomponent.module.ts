import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

//primeng component
import { InputText } from 'primeng/inputtext';
import { Sidebar } from 'primeng/sidebar';
import { Badge } from 'primeng/badge';
import { RadioButton } from 'primeng/radiobutton';
import { InputSwitch } from 'primeng/inputswitch';
import { Ripple } from 'primeng/ripple';
import { DropdownModule } from 'primeng/dropdown';
import { SelectButton } from 'primeng/selectbutton';
import { Button } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { TableModule } from 'primeng/table';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Toast } from 'primeng/toast';
import { MultiSelect } from 'primeng/multiselect';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { DatePicker } from 'primeng/datepicker';
import { ToggleButton } from 'primeng/togglebutton';
import { Password } from 'primeng/password';
import { Chip } from 'primeng/chip';
import { Fieldset } from 'primeng/fieldset';
import { Card } from 'primeng/card';
import { Tooltip } from 'primeng/tooltip';
import { Image } from 'primeng/image';
import { Menu } from 'primeng/menu';
import { ClipboardModule } from 'ngx-clipboard';
import { Paginator } from 'primeng/paginator';
import { FileUpload } from 'primeng/fileupload';
import { Textarea } from 'primeng/textarea';
import { DynamicDialog } from 'primeng/dynamicdialog';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    InputText,
    Sidebar,
    Badge,
    RadioButton,
    InputSwitch,
    Ripple,
    DropdownModule,
    SelectButton,
    Button,
    Checkbox,
    TableModule,
    ConfirmDialog,
    Toast,
    MultiSelect,
    OverlayPanelModule,
    DatePicker,
    ToggleButton,
    Password,
    Chip,
    Fieldset,
    Card,
    Tooltip,
    Image,
    Menu,
    ClipboardModule,
    Paginator,
    FileUpload,
    Textarea,
    DynamicDialog
  ],
  exports: [
    InputText,
    Sidebar,
    Badge,
    RadioButton,
    InputSwitch,
    Ripple,
    DropdownModule,
    SelectButton,
    Button,
    Checkbox,
    TableModule,
    ConfirmDialog,
    MultiSelect,
    OverlayPanelModule,
    DatePicker,
    Toast,
    MultiSelect,
    ToggleButton,
    Password,
    Chip,
    Fieldset,
    Card,
    Tooltip,
    Image,
    Menu,
    ClipboardModule,
    Paginator,
    FileUpload,
    Textarea,
    DynamicDialog
  ]
})
export class UIComponentModule { }
