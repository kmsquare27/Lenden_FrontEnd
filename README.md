# FinanceDream

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 14.2.4.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

# Finance-angular-template

############ The way how to add a new module in this project ############

###### Takrimul Hasan

Go to the parent module where you want to add a new module. i.e, src/app/admin

# ng generate module <name> --routing

# example : ng generate module event --routing

This command does several things:

Create the event module.
Set up routing for the module.
Avoid creating a component.

--->>> To create a component within this new feature module:

# navigate to module folder by cd <module_name>

# ng generate component <your-component-name>

# example : ng generate component event-details

Creates the EventDetailsComponent inside the event module directory.
Automatically adds the new component to the EventModule (in event.module.ts).

--->>> To create a service for this feature:

# ng g service event --flat=true --skip-tests=true

Explanation:
--flat=true: Creates the service in the event folder without creating a new subfolder.
--skip-tests=true: Skips generating the spec (test) file for the service.

--->>> To create a modle for this module:

Angular doesn't have a built-in command to generate a model like it does for services, but you can manually create a model file. Here's how to do it:

Create the Model File: Create a model.ts file inside the event module directory.

--->>>> To create a directive for this feature module:

ng generate directive event/event-highlight --module event
