import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  OnDestroy,
  viewChild
} from '@angular/core';
import * as THREE from 'three';
import { beforeRender, extend, injectStore, NgtArgs } from 'angular-three';
import { OrbitControls } from 'three-stdlib';
import { gltfResource } from 'angular-three-soba/loaders';
import { NgtsCenter, NgtsEnvironmentCube } from 'angular-three-soba/staging';
// @ts-ignore
import pipboy from '../../../assets/models/pipboy_turnedOff.glb' with { loader: 'file' };
import {
  NgtpBloom,
  NgtpEffectComposer,
  NgtpHueSaturation,
  NgtpVignette
} from 'angular-three-postprocessing';
import { SharedService } from '../../services/sharedData-service';
import { Subject, takeUntil } from 'rxjs';

extend({ THREE, OrbitControls });

@Component({
  selector: 'app-scene-graph',
  imports: [
    NgtArgs,
    NgtsCenter,
    NgtpEffectComposer,
    NgtpVignette,
    NgtpHueSaturation,
    NgtsEnvironmentCube,
    NgtpBloom
  ],
  templateUrl: './scene-graph.html',
  styleUrl: './scene-graph.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SceneGraph implements OnDestroy {
  protected gltf = gltfResource(() => pipboy);

  private destroy$ = new Subject<void>();
  modelControlStatus: 'usingPipboy' | 'notUsingPipboy' = 'notUsingPipboy';
  meshRef? = viewChild<ElementRef<THREE.Mesh>>('mesh');

  private targetQuaternion = new THREE.Quaternion();
  private targetScale = new THREE.Vector3(1, 1, 1);
  private targetPosition = new THREE.Vector3(0, 0, 0);

  private lerpSpeed = 0.02;
  private animationId: number | null = null;

  constructor(private sharedDataService: SharedService) {
    this.listenToPipBoyState();

    setTimeout(() => {
      this.setIdleState();
    }, 500);

    beforeRender(({ delta }) => {
      if (this.modelControlStatus === 'notUsingPipboy') {

        if(this.meshRef)
        {
          this.meshRef()!.nativeElement.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(delta * 2));
        }
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private listenToPipBoyState() {
    this.sharedDataService.isPipBoyUsed$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isUsed => {
        isUsed ? this.activatePipBoy() : this.setIdleState();
      });
  }

  private setIdleState() {
    this.modelControlStatus = 'notUsingPipboy';

    this.targetQuaternion.setFromEuler(
      new THREE.Euler(0, Math.PI / 2, 0)
    );

    this.targetScale.set(1, 1, 1);
    this.targetPosition.set(0, 0, 0);

    this.animate();
  }

  private activatePipBoy() {
    this.modelControlStatus = 'usingPipboy';

    const baseRotation = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0, Math.PI / 2, 0)
    );

    const worldZRotation = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 0, 1),
      THREE.MathUtils.degToRad(-40)
    );

    this.targetQuaternion.copy(worldZRotation).multiply(baseRotation);

    this.targetScale.set(2.5, 2.5, 2.5);
    this.targetPosition.set(3, -2, 0);

    this.animate();
  }

  private clampToTarget(mesh: THREE.Mesh) {
    mesh.quaternion.copy(this.targetQuaternion);
    mesh.scale.copy(this.targetScale);
    mesh.position.copy(this.targetPosition);

    mesh.quaternion.normalize();
  }


  private animate() {
    if (this.animationId) cancelAnimationFrame(this.animationId);

    if (this.meshRef) {
      const mesh = this.meshRef()!.nativeElement;
      if (!mesh) return;

      mesh.quaternion.slerp(this.targetQuaternion, this.lerpSpeed);
      mesh.scale.lerp(this.targetScale, this.lerpSpeed);
      mesh.position.lerp(this.targetPosition, this.lerpSpeed);

      const rotDone =
        1 - Math.abs(mesh.quaternion.dot(this.targetQuaternion)) < 0.0005;

      const posDone =
        mesh.position.distanceTo(this.targetPosition) < 0.001;

      const scaleDone =
        mesh.scale.distanceTo(this.targetScale) < 0.001;

      if (rotDone && posDone && scaleDone) {
        this.clampToTarget(mesh);
        this.animationId = null;
        return;
      }

      this.animationId = requestAnimationFrame(() => this.animate());
    }
  }
}
