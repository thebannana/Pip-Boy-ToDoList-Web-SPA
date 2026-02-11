import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import {NgtCanvas, NgtCanvasContent, NgtCanvasImpl} from "angular-three/dom";
import {SceneGraph} from '../scene-graph/scene-graph';
import {HttpClient} from '@angular/common/http';
import {SharedService} from '../../services/sharedData-service';
import {TaskDto} from '../../DTOs/task-dto';
import {AudioPlayerDto} from '../../DTOs/audioPlayer-dto';
import {PipboyDto} from '../../DTOs/pipboy-dto';
import {TextWriterDto} from '../../DTOs/textWriter-dto';
import {TaskService} from '../../services/task-service';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {TaskRequestDto} from '../../DTOs/task-request-dto';

@Component({
  selector: 'app-home',
  imports: [
    NgtCanvasImpl,
    SceneGraph,
    NgtCanvasContent,
    SceneGraph,
    NgtCanvas,
    ReactiveFormsModule
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})

export class HomeComponent implements AfterViewInit, OnDestroy, OnInit {
  protected _textWriter: TextWriterDto;
  protected _audioPlayer: AudioPlayerDto;
  protected _pipBoySound: AudioPlayerDto;
  protected _falloutTheme: AudioPlayerDto;
  protected _pipBoy: PipboyDto;
  protected terminalButtonStart: string;
  @ViewChild('canvasRef', {static: false}) canvasRef!: ElementRef<HTMLCanvasElement>;
  inputFormGroup!: FormGroup;
  editingTask: TaskDto | null = null;
  skipIntro: boolean;
  mutedAudio: boolean;
  isLoading: boolean;

  constructor(
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private sharedDataService: SharedService,
    private taskService: TaskService,
    private _formBuilder: FormBuilder) {

    this.terminalButtonStart = "button-outline";
    this.skipIntro = localStorage.getItem('skipIntro') == "true";
    this.mutedAudio = localStorage.getItem('mutedAudio') == "true";
    this.isLoading = false;

    this._textWriter = {
      isTyping: false,
      currentIndex: 0,
      text: "",
      introText: "",
      typingInterval: null,
      cursorTimer: null,
      showCursor: false,
      isAppDesc: false
    }

    this._audioPlayer = {
      audioPlayer: new Audio(),
      isPlaying: false,
      src: 'assets/audios/terminal_with_music.mp3'
    }

    this._pipBoySound = {
      audioPlayer: new Audio(),
      isPlaying: false,
      src: 'assets/audios/pipboy_task_added.mp3'
    }

    this._falloutTheme = {
      audioPlayer: new Audio(),
      isPlaying: false,
      src: 'assets/audios/fallout_theme.mp3'
    }

    this._pipBoy = {
      isWorking: false,
      isPoweredOn: false,
      currentTab: "tasks",
      taskList: [],
      completedTaskList: []
    }

    this.loadTextFromAssets();
  }

  private loadTextFromAssets() {
    this.http.get('assets/text/terminal_text.txt', {responseType: 'text'}).subscribe(text => {
      this._textWriter.text = text;
    })
  }

  ngOnInit() {
    this.inputFormGroup = this._formBuilder.group({
      input: ['', Validators.required]
    });
    this.getTasks();
  }

  ngAfterViewInit() {
    if(this.skipIntro){
      this.playAudio(this._falloutTheme);
      const terminalRef = document.querySelector('.content-intro');
      terminalRef?.classList.add('disappear');
      this.restartTyping();
    }
    this.muteAudio();
  }

  ngOnDestroy() {
    if (this._textWriter.typingInterval) clearTimeout(this._textWriter.typingInterval);
    if (this._textWriter.cursorTimer) clearInterval(this._textWriter.cursorTimer);
  }

  onStartExperience() {
    const button = document.querySelector('.button-outline');
    button?.classList.add('disable-animation');

    document.body.classList.add('terminal-activate');
    setTimeout(() => document.body.classList.remove('terminal-activate'), 300);

    setTimeout(() => {
      this.showRobcoLogo();
      this.startTerminal();
    }, 800);
  }

  showRobcoLogo(): void {
    this.http.get('assets/text/robco_logo.txt', {responseType: 'text'}).subscribe(text => {
      this._textWriter.introText += text;
    })
  }

  startTerminal() {
    this.playAudio(this._audioPlayer);
    this.startCursorBlinking();
    setTimeout(() => {
      this.startTyping();
    }, 2000);
  }

  startTyping(): void {
    this._textWriter.isTyping = true;
    this.typeNextCharacter();
  }

  typeNextCharacter(): void {
    if (this._textWriter.currentIndex < this._textWriter.text.length) {
      const burstSize = 15;
      const endIndex = Math.min(this._textWriter.currentIndex + burstSize,
        this._textWriter.text.length);

      for (let i = this._textWriter.currentIndex; i < endIndex; i++) {
        this._textWriter.introText += this._textWriter.text[i];
      }
      this._textWriter.currentIndex = endIndex;

      this.cdr.detectChanges();
      this.autoScroll();

      if (this._textWriter.currentIndex < this._textWriter.text.length) {
        this._textWriter.typingInterval = setTimeout(() => {
          this.typeNextCharacter();
        }, 30);
      } else {
        if (this._textWriter.isAppDesc) {
          this._textWriter.isTyping = false;
          if (this._textWriter.cursorTimer) {
            clearTimeout(this._textWriter.cursorTimer);
          }
          this.cdr.detectChanges();
          this.autoScroll();
        } else {
          this.finishTyping();
        }
      }
    }
  }

  finishTyping(): void {
    this._textWriter.isTyping = false;
    this._textWriter.introText = "";
    this.cdr.detectChanges();
    this.autoScroll();
    this.fadeOutScreen();
  }

  fadeOutScreen(): void {
    const terminalScreen = document.querySelector('.content-intro');
    terminalScreen?.classList.add('fadeOut');

    setTimeout(() => {
      terminalScreen?.classList.add('disappear');
      this.restartTyping();
    }, 1500)
  }

  private autoScroll(): void {
    const terminal = document.querySelector('.intro-terminal-text') as HTMLElement;
    const header = document.querySelector('.title') as HTMLElement;

    if (terminal && terminal.scrollHeight > terminal.clientHeight) {
      terminal.scrollTop = terminal.scrollHeight;
    } else if (header && header.scrollHeight > header.clientHeight) {
      header.scrollTop = header.scrollHeight;
    }
  }

  startCursorBlinking(): void {
    this._textWriter.cursorTimer = setInterval(() => {
      this._textWriter.showCursor = !this._textWriter.showCursor;
      this.cdr.detectChanges();
    }, 400)
  }

  playAudio(sound: AudioPlayerDto): void {
    sound.audioPlayer.src = sound.src;
    sound.audioPlayer.volume = 0.1;
    sound.audioPlayer.load();
    sound.audioPlayer.play();
  }

  muteAudioToggle(){
    this.mutedAudio = !this.mutedAudio;

    if(this.mutedAudio){
      localStorage.setItem("mutedAudio", "true");
    }else{
      localStorage.setItem("mutedAudio", "false");
    }

    this.muteAudio();
  }

  muteAudio(): void {
    if(this.mutedAudio){
      this._audioPlayer.audioPlayer.volume = 0;
      this._pipBoySound.audioPlayer.volume = 0;
      this._falloutTheme.audioPlayer.volume = 0;
    }else{
      this._audioPlayer.audioPlayer.volume = 0.1;
      this._pipBoySound.audioPlayer.volume = 0.1;
      this._falloutTheme.audioPlayer.volume = 0.1;
    }
  }

  skipIntroToggle():void{
    this.skipIntro = !this.skipIntro;

    if(this.skipIntro)
    {
      localStorage.setItem("skipIntro", "true");
    }else{
      localStorage.setItem("skipIntro", "false");
    }
  }

  loadTitleAnimation(): void {
    const intro = document.querySelector('.intro-terminal-text') as HTMLElement;
    if (intro) {
      intro.offsetHeight;
      intro.classList.add('title-animation');
    }
  }

  restartTyping(): void {
    this._textWriter.isTyping = false;
    this.loadTextFromAssets();
    this._textWriter.currentIndex = 0;
    this._textWriter.showCursor = false;
    this._textWriter.isAppDesc = true;

    this.http.get('assets/text/app_desc.txt', {responseType: 'text'}).subscribe(text => {
      this._textWriter.text = text;
    })

    this.http.get('assets/text/app_credits.txt', {responseType: 'text'}).subscribe(text => {
      this._textWriter.introText += text;
    })

    if (this._textWriter.typingInterval) {
      clearTimeout(this._textWriter.typingInterval);
    }

    if (this._textWriter.cursorTimer) {
      clearTimeout(this._textWriter.cursorTimer);
    }

    setTimeout(() => {
      const header = document.querySelector('.header') as HTMLElement;
      header.classList.add('active');

      this.startCursorBlinking();
      this.startTyping();
      this.loadTitleAnimation();
    }, 1000)
  }

  pipboyButtonIdle(): void {
    const pipboyButtonRef = document.querySelector('.pipboy-button-start');

    this._pipBoy.isWorking = !this._pipBoy.isWorking;

    if (pipboyButtonRef) {
      pipboyButtonRef.classList.add('disabled');
      setTimeout(() => {
        pipboyButtonRef.classList.remove('disabled');
        this.togglePipBoyInterface();
      }, 1300);
    }
  }

  togglePipBoyInterface(): void {
    const screen = document.querySelector('.pipboy-screen') as HTMLElement;

    if (!screen) return;

    setTimeout(() => {
      screen.classList.remove('idle', 'on', 'off');

      if (this._pipBoy.isWorking) {
        screen.classList.add('on');
        this.playGif();

        setTimeout(()=>{
          this.hideGif();
        },2000);

      } else {
        screen.classList.add('off');
      }
    }, 500);
  }

  checkTask(task:TaskDto, event: MouseEvent): void{
    const taskElement = event?.currentTarget as HTMLElement;
    taskElement?.classList.add('task-finishing');
    this.isLoading = true;
    this.cdr.detectChanges();

    const updatedTask: TaskDto = {
      ...task,
      isFinished: !task.isFinished};

    this.taskService.updateTask(updatedTask).subscribe({
      next: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.moveTasksBetweenLists(updatedTask);
      },error:error => {
        console.log(error);
      }
    })
  }

  moveTasksBetweenLists(task: TaskDto){
    setTimeout(()=>{
      if(task && task.isFinished){
        this._pipBoy.completedTaskList.push(task);
        const index = this._pipBoy.taskList.findIndex(t=>t.id === task.id)

        if(index > -1){
          this._pipBoy.taskList.splice(index, 1);
        }
      }else{
        this._pipBoy.taskList.push(task);
        const index = this._pipBoy.completedTaskList.findIndex(t=>t.id === task.id)

        if(index > -1){
          this._pipBoy.completedTaskList.splice(index, 1);
        }
      }
    },200);
  }

  openTasksTab(): void{
    this._pipBoy.currentTab = "tasks";
  }

  openCompletedTasksTab(): void{
    this._pipBoy.currentTab = "completedTasks";
  }

  pipBoyStarted(): void {
    this.pipboyButtonIdle();

    const headerReference = document.querySelector('.header') as HTMLElement;
    if (this._pipBoy.isWorking) {
      headerReference?.classList.remove('appear');
      headerReference?.classList.add('disappear');
    } else {
      headerReference?.classList.remove('disappear');
      headerReference?.classList.add('appear');
    }

    this.sharedDataService.toggleVisible();
  }

  playGif(): void {
    const gif = document.querySelector('.pipboy-gif') as HTMLElement;
    gif.classList.remove('fadeOut', 'done');
    gif.classList.add('fadeIn');
  }

  hideGif(): void {
    const gif = document.querySelector('.pipboy-gif') as HTMLElement;
    gif.classList.remove('fadeIn');
    gif.classList.add('fadeOut');

    gif.addEventListener('animationend', () => {
      if (gif.classList.contains('fadeOut')) {
        gif.classList.add('done');
        setTimeout(() => gif.classList.remove('done'), 100);
      }
    });

  }

  addTask(): void {
    if (this.inputFormGroup.invalid) return;
    this.isLoading = true;
    this.cdr.detectChanges();

    const value = (this.inputFormGroup.get('input')?.value ?? '').trim();
    if (!value) return;

    console.log("Add/Edit task initiated: ", this.editingTask);

    if (this.editingTask) {
      const updatedTask: TaskDto = {
        ...this.editingTask,
        taskText: value
      };

      this.taskService.updateTask(updatedTask).subscribe({
        next: () => {
          this.isLoading = false;
          this.cdr.detectChanges();
          switch (this._pipBoy.currentTab){
            case 'tasks':
              const tIndex = this._pipBoy.taskList.findIndex(t => t.id === updatedTask.id);
              if (tIndex !== -1) {
                this._pipBoy.taskList[tIndex] = updatedTask;
              }
              break;
              case 'completedTasks':
                const ctIndex = this._pipBoy.completedTaskList.findIndex(t => t.id === updatedTask.id);
                if (ctIndex !== -1) {
                  this._pipBoy.completedTaskList[ctIndex] = updatedTask;
                }
          }

          this.editingTask = null;
          this.inputFormGroup.reset();
        },
        error: err => console.error(err)
      });

    } else {
      const task: TaskRequestDto = {
        taskText: value,
        isFinished: false
      };

      this.taskService.postTask(task).subscribe({
        next: (createdTask) => {
          this.isLoading = false;
          this.cdr.detectChanges();
          this._pipBoy.taskList.push(createdTask);
          this.inputFormGroup.reset();
        },
        error: err => console.error(err)
      });
    }

    this.playGif();
    this.playAudio(this._pipBoySound);
    setTimeout(() => this.hideGif(), 2000);
  }

  toggleMoreMenu(event: Event): void {
    const taskRow = (event.target as HTMLElement).closest('.pipboy-main-body-content-task');
    const menu = taskRow?.querySelector('.pipboy-more-menu');

    document.querySelectorAll('.pipboy-more-menu.show')
      .forEach(m => (m as HTMLElement).classList.remove('show'));

    if(menu?.classList.contains('show')){
      menu?.classList.remove('show');
    }else{
      menu?.classList.toggle('show');
    }
  }

  getTasks(): void{
    this.taskService.getTasks().subscribe({
      next:(response) =>{
        this._pipBoy.taskList = response.taskList ?? [];
        this._pipBoy.completedTaskList = response.completedTaskList ?? [];
      },error:error =>{
        console.error(error);
    }
    })
  }

  editTask(task: TaskDto): void{
    this.editingTask = {...task};

    this.inputFormGroup.patchValue({
      input: task.taskText
    });
  }

  deleteTask(task:TaskDto): void{
    this.isLoading = true;
    this.cdr.detectChanges();

    this.taskService.deleteTask(task.id).subscribe({
      next:() =>{
        this.isLoading = false;
        this.cdr.detectChanges();
        switch (this._pipBoy.currentTab){
          case 'tasks':
              this._pipBoy.taskList = this._pipBoy.taskList.filter(t=>t.id !== task.id);
            break;
          case 'completedTasks':
              this._pipBoy.completedTaskList = this._pipBoy.completedTaskList.filter(t=>t.id !== task.id);
            break;
        }
      },error:error =>{
        console.error(error);
      }
    })
  }

  cancelEdit(): void {
    this.inputFormGroup.reset();
    this.editingTask = null;
  }

  @HostListener('document:click', ['$event'])
  closeMenus(event: MouseEvent): void {
    document.querySelectorAll('.pipboy-more-menu.show').forEach(menu => {
      menu.classList.remove('show');
    });
  }
}
