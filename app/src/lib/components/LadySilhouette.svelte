<script lang="ts">
	import { onMount } from 'svelte';
	import gsap from 'gsap';

	let { dressColor = '#e5e7eb', skirtColor = '#d1d5db', accessoryColor = '#9ca3af', class: className = '' } = $props<{
		dressColor?: string;
		skirtColor?: string;
		accessoryColor?: string;
		class?: string;
	}>();

	let svg: SVGSVGElement;
	let timeline: gsap.core.Timeline | null = null;
	let currentPose = 0;

	// Keep values VERY small — this is a flat SVG, not a rigged skeleton.
	// Max rotation: arms ~8deg, legs ~3deg, head ~3deg, body ~2deg
	const POSES = [
		// Pose 0: neutral
		{ body: 0, head: 0, armL: 0, armR: 0, legL: 0, legR: 0 },
		// Pose 1: slight tilt right, relaxed
		{ body: 2, head: 3, armL: -3, armR: 5, legL: 0, legR: 2 },
		// Pose 2: tilt left, arm out with bag
		{ body: -2, head: -3, armL: 6, armR: -3, legL: 2, legR: -1 },
		// Pose 3: confident, subtle weight shift
		{ body: 1.5, head: 2, armL: -5, armR: 8, legL: -2, legR: 3 },
		// Pose 4: playful, opposite tilt
		{ body: -1.5, head: -2, armL: 4, armR: -6, legL: 3, legR: -2 },
	];

	function animateToPose(poseIndex: number) {
		if (!svg || poseIndex === currentPose) return;

		const pose = POSES[poseIndex];
		const dur = 0.8;
		const ease = 'power2.inOut';

		timeline?.kill();
		timeline = gsap.timeline();

		// Upper body (head+hair+dress+arms) rotates together at waist
		timeline.to(svg.querySelector('.upper-body'), {
			rotation: pose.body,
			transformOrigin: '80px 118px', // waist pivot
			duration: dur,
			ease,
		}, 0);

		// Head tilts slightly relative to body
		timeline.to(svg.querySelector('.head-group'), {
			rotation: pose.head,
			transformOrigin: '80px 54px',
			duration: dur,
			ease,
		}, 0);

		// Arms swing from shoulder joints
		timeline.to(svg.querySelector('.arm-left'), {
			rotation: pose.armL,
			transformOrigin: '52px 85px',
			duration: dur,
			ease,
		}, 0);

		timeline.to(svg.querySelector('.arm-right'), {
			rotation: pose.armR,
			transformOrigin: '108px 85px',
			duration: dur,
			ease,
		}, 0);

		// Legs pivot from hips
		timeline.to(svg.querySelector('.leg-left'), {
			rotation: pose.legL,
			transformOrigin: '65px 206px',
			duration: dur,
			ease,
		}, 0);

		timeline.to(svg.querySelector('.leg-right'), {
			rotation: pose.legR,
			transformOrigin: '90px 206px',
			duration: dur,
			ease,
		}, 0);

		currentPose = poseIndex;
	}

	function nextPose() {
		const next = (currentPose + 1) % POSES.length;
		animateToPose(next);
	}

	let autoTimer: ReturnType<typeof setInterval> | null = null;

	onMount(() => {
		// Auto-cycle poses every 5 seconds
		autoTimer = setInterval(() => {
			nextPose();
		}, 5000);

		return () => {
			if (autoTimer) clearInterval(autoTimer);
			timeline?.kill();
		};
	});

	function handleTap() {
		// Reset auto timer on manual tap
		if (autoTimer) clearInterval(autoTimer);
		nextPose();
		autoTimer = setInterval(nextPose, 5000);
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<svg
	bind:this={svg}
	viewBox="0 0 160 280"
	fill="none"
	xmlns="http://www.w3.org/2000/svg"
	class="drop-shadow-lg cursor-pointer w-[160px] h-[280px] md:w-[200px] md:h-[350px] lg:w-[220px] lg:h-[385px] {className}"
	role="img"
	aria-label="lady silhouette wearing lucky colors"
	onclick={handleTap}
>
	<!-- Upper body group: rotates together at waist (80, 118) -->
	<g class="upper-body">
		<!-- Hair + Head (head-group tilts slightly extra) -->
		<g class="head-group">
			<ellipse cx="80" cy="32" rx="22" ry="26" fill="#4a3728" />
			<path d="M58 30 Q56 58 62 60 Q70 50 80 48 Q90 50 98 60 Q104 58 102 30" fill="#4a3728" />
			<ellipse cx="80" cy="38" rx="16" ry="18" fill="#f5d0b0" />
			<rect x="74" y="54" width="12" height="10" rx="4" fill="#f5d0b0" />
		</g>

		<!-- Dress / Top -->
		<path
			d="M64 64 Q56 70 52 85 Q50 92 52 100 Q56 110 58 118 L102 118 Q104 110 108 100 Q110 92 108 85 Q104 70 96 64 Q90 62 80 62 Q70 62 64 64Z"
			fill={dressColor}
			class="transition-colors duration-500"
		/>
		<path d="M70 64 Q80 72 90 64" stroke="white" stroke-opacity="0.3" stroke-width="1.5" fill="none" />

		<!-- Left Arm + Handbag -->
		<g class="arm-left">
			<path d="M52 85 Q42 95 36 115 Q34 122 38 124 Q42 122 46 114 L52 100" fill="#f5d0b0" />
			<rect x="22" y="114" width="20" height="16" rx="4" fill={accessoryColor} class="transition-colors duration-500" />
			<path d="M26 114 Q32 104 38 114" stroke={accessoryColor} stroke-width="2.5" fill="none" class="transition-colors duration-500" />
			<line x1="26" y1="122" x2="38" y2="122" stroke="white" stroke-opacity="0.25" stroke-width="1" />
		</g>

		<!-- Right Arm -->
		<g class="arm-right">
			<path d="M108 85 Q118 95 124 115 Q126 122 122 124 Q118 122 114 114 L108 100" fill="#f5d0b0" />
		</g>
	</g>

	<!-- Skirt (stays mostly static, anchored at waist) -->
	<path
		d="M58 118 Q48 155 38 200 Q36 210 50 210 L80 206 L110 210 Q124 210 122 200 Q112 155 102 118Z"
		fill={skirtColor}
		class="transition-colors duration-500"
	/>
	<path d="M64 128 Q58 168 54 200" stroke="white" stroke-opacity="0.15" stroke-width="1" fill="none" />
	<path d="M80 120 Q80 168 80 206" stroke="white" stroke-opacity="0.15" stroke-width="1" fill="none" />
	<path d="M96 128 Q102 168 106 200" stroke="white" stroke-opacity="0.15" stroke-width="1" fill="none" />

	<!-- Left Leg + Shoe -->
	<g class="leg-left">
		<path d="M60 206 Q58 230 56 252 Q55 258 60 258 L68 258 Q70 256 68 252 L70 210" fill="#f5d0b0" />
		<path d="M54 254 Q52 262 54 266 L72 266 Q74 262 72 256 L60 254Z" fill="#4a3728" />
	</g>

	<!-- Right Leg + Shoe -->
	<g class="leg-right">
		<path d="M92 210 Q94 230 96 252 Q97 256 92 258 L84 258 Q82 256 84 252 L88 206" fill="#f5d0b0" />
		<path d="M88 254 Q86 256 80 266 L98 266 Q100 262 98 254Z" fill="#4a3728" />
	</g>
</svg>
