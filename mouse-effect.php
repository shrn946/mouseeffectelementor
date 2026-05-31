<?php
/*
Plugin Name:  Mouse Effect Elementor
Description: Add an enchanting star mouse hover effect to various sections and elements on your Elementor-powered WordPress website. Engage your visitors with a captivating visual experience as they navigate through your content.
Version: 1.1
Author: Your Name
License: GPL-2.0+
*/

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function mouse_effect_enqueue_assets() {
	$script_path = plugin_dir_path( __FILE__ ) . 'script.js';
	$style_path  = plugin_dir_path( __FILE__ ) . 'style.css';

	wp_enqueue_script(
		'mouse-effect-frontend',
		plugin_dir_url( __FILE__ ) . 'script.js',
		array(),
		file_exists( $script_path ) ? (string) filemtime( $script_path ) : '1.1.0',
		true
	);

	wp_enqueue_style(
		'mouse-effect-frontend',
		plugin_dir_url( __FILE__ ) . 'style.css',
		array(),
		file_exists( $style_path ) ? (string) filemtime( $style_path ) : '1.1.0'
	);
}
add_action( 'wp_enqueue_scripts', 'mouse_effect_enqueue_assets' );

function mouse_effect_bootstrap_elementor_integration() {
	add_action( 'elementor/element/section/section_layout/after_section_end', 'mouse_effect_register_controls', 10, 2 );
	add_action( 'elementor/element/container/section_layout/after_section_end', 'mouse_effect_register_controls', 10, 2 );

	add_action( 'elementor/frontend/section/before_render', 'mouse_effect_add_render_attributes', 10, 1 );
	add_action( 'elementor/frontend/container/before_render', 'mouse_effect_add_render_attributes', 10, 1 );
}
add_action( 'elementor/init', 'mouse_effect_bootstrap_elementor_integration' );

function mouse_effect_register_controls( $element, $args ) {
	if ( ! class_exists( '\Elementor\Controls_Manager' ) ) {
		return;
	}

	$element->start_controls_section(
		'mouse_effect_section',
		array(
			'label' => esc_html__( 'Mouse Trail Effects', 'mouse-effect-elementor' ),
			'tab'   => \Elementor\Controls_Manager::TAB_ADVANCED,
		)
	);

	$element->add_control(
		'mouse_effect_enable',
		array(
			'label'        => esc_html__( 'Enable Mouse Effect', 'mouse-effect-elementor' ),
			'type'         => \Elementor\Controls_Manager::SWITCHER,
			'label_on'     => esc_html__( 'Yes', 'mouse-effect-elementor' ),
			'label_off'    => esc_html__( 'No', 'mouse-effect-elementor' ),
			'return_value' => 'yes',
			'default'      => '',
		)
	);

	$element->add_control(
		'mouse_effect_type',
		array(
			'label'     => esc_html__( 'Effect Type', 'mouse-effect-elementor' ),
			'type'      => \Elementor\Controls_Manager::SELECT,
			'default'   => 'stars',
			'options'   => array(
				'stars'           => esc_html__( 'Stars', 'mouse-effect-elementor' ),
				'trail'           => esc_html__( 'Trail', 'mouse-effect-elementor' ),
				'ripple'          => esc_html__( 'Ripple', 'mouse-effect-elementor' ),
				'comet_stars'     => esc_html__( 'Comet Stars', 'mouse-effect-elementor' ),
				'galaxy_sparkles' => esc_html__( 'Galaxy Sparkles', 'mouse-effect-elementor' ),
				'neon_trail'      => esc_html__( 'Neon Trail', 'mouse-effect-elementor' ),
				'ember_trail'     => esc_html__( 'Ember Trail', 'mouse-effect-elementor' ),
				'prism_trail'     => esc_html__( 'Prism Trail', 'mouse-effect-elementor' ),
				'vapor_trail'     => esc_html__( 'Vapor Trail', 'mouse-effect-elementor' ),
				'pulse_ripple'    => esc_html__( 'Pulse Ripple', 'mouse-effect-elementor' ),
				'echo_ripple'     => esc_html__( 'Echo Ripple', 'mouse-effect-elementor' ),
				'shockwave'       => esc_html__( 'Shockwave Rings', 'mouse-effect-elementor' ),
				'sonar_wave'      => esc_html__( 'Sonar Wave', 'mouse-effect-elementor' ),
			),
			'condition' => array(
				'mouse_effect_enable' => 'yes',
			),
		)
	);

	$element->add_control(
		'mouse_effect_primary_color',
		array(
			'label'     => esc_html__( 'Primary Color', 'mouse-effect-elementor' ),
			'type'      => \Elementor\Controls_Manager::COLOR,
			'default'   => '#f992fd',
			'condition' => array(
				'mouse_effect_enable' => 'yes',
			),
		)
	);

	$element->add_control(
		'mouse_effect_secondary_color',
		array(
			'label'     => esc_html__( 'Secondary Color', 'mouse-effect-elementor' ),
			'type'      => \Elementor\Controls_Manager::COLOR,
			'default'   => '#fcfeff',
			'condition' => array(
				'mouse_effect_enable' => 'yes',
			),
		)
	);

	$element->add_control(
		'mouse_effect_enable_third_color',
		array(
			'label'        => esc_html__( 'Enable Third Color', 'mouse-effect-elementor' ),
			'type'         => \Elementor\Controls_Manager::SWITCHER,
			'label_on'     => esc_html__( 'Yes', 'mouse-effect-elementor' ),
			'label_off'    => esc_html__( 'No', 'mouse-effect-elementor' ),
			'return_value' => 'yes',
			'default'      => '',
			'condition'    => array(
				'mouse_effect_enable' => 'yes',
			),
		)
	);

	$element->add_control(
		'mouse_effect_third_color',
		array(
			'label'     => esc_html__( 'Third Color', 'mouse-effect-elementor' ),
			'type'      => \Elementor\Controls_Manager::COLOR,
			'default'   => '#8dfdff',
			'condition' => array(
				'mouse_effect_enable'              => 'yes',
				'mouse_effect_enable_third_color'  => 'yes',
			),
		)
	);

	$element->add_control(
		'mouse_effect_speed',
		array(
			'label'       => esc_html__( 'Speed', 'mouse-effect-elementor' ),
			'type'        => \Elementor\Controls_Manager::NUMBER,
			'default'     => 1,
			'min'         => 0.2,
			'max'         => 3,
			'step'        => 0.1,
			'description' => esc_html__( 'Lower is slower. Higher is faster.', 'mouse-effect-elementor' ),
			'condition'   => array(
				'mouse_effect_enable' => 'yes',
			),
		)
	);

	$element->add_control(
		'mouse_effect_density',
		array(
			'label'       => esc_html__( 'Density', 'mouse-effect-elementor' ),
			'type'        => \Elementor\Controls_Manager::NUMBER,
			'default'     => 10,
			'min'         => 1,
			'max'         => 100,
			'step'        => 1,
			'description' => esc_html__( 'Controls particle amount.', 'mouse-effect-elementor' ),
			'condition'   => array(
				'mouse_effect_enable' => 'yes',
			),
		)
	);

	$element->end_controls_section();
}

function mouse_effect_add_render_attributes( $element ) {
	$settings = $element->get_settings_for_display();

	if ( empty( $settings['mouse_effect_enable'] ) || 'yes' !== $settings['mouse_effect_enable'] ) {
		return;
	}

	$allowed_types = array(
		'stars',
		'trail',
		'ripple',
		'comet_stars',
		'galaxy_sparkles',
		'neon_trail',
		'ember_trail',
		'prism_trail',
		'vapor_trail',
		'pulse_ripple',
		'echo_ripple',
		'shockwave',
		'sonar_wave',
	);
	$effect_type   = isset( $settings['mouse_effect_type'] ) ? sanitize_key( $settings['mouse_effect_type'] ) : 'stars';
	$effect_type   = in_array( $effect_type, $allowed_types, true ) ? $effect_type : 'stars';

	$primary_color = isset( $settings['mouse_effect_primary_color'] ) ? sanitize_hex_color( $settings['mouse_effect_primary_color'] ) : '#f992fd';
	$primary_color = $primary_color ? $primary_color : '#f992fd';

	$secondary_color = isset( $settings['mouse_effect_secondary_color'] ) ? sanitize_hex_color( $settings['mouse_effect_secondary_color'] ) : '#fcfeff';
	$secondary_color = $secondary_color ? $secondary_color : '#fcfeff';

	$use_third_color = ! empty( $settings['mouse_effect_enable_third_color'] ) && 'yes' === $settings['mouse_effect_enable_third_color'];
	$third_color     = isset( $settings['mouse_effect_third_color'] ) ? sanitize_hex_color( $settings['mouse_effect_third_color'] ) : '#8dfdff';
	$third_color     = $third_color ? $third_color : '#8dfdff';

	$speed = isset( $settings['mouse_effect_speed'] ) ? (float) $settings['mouse_effect_speed'] : 1.0;
	$speed = min( 3.0, max( 0.2, $speed ) );

	$density = isset( $settings['mouse_effect_density'] ) ? absint( $settings['mouse_effect_density'] ) : 10;
	$density = min( 100, max( 1, $density ) );

	$config = array(
		'type'           => $effect_type,
		'primaryColor'   => $primary_color,
		'secondaryColor' => $secondary_color,
		'useThirdColor'  => $use_third_color,
		'thirdColor'     => $use_third_color ? $third_color : '',
		'speed'          => $speed,
		'density'        => $density,
	);

	$config_json = wp_json_encode( $config );
	if ( false === $config_json ) {
		return;
	}

	$element->add_render_attribute( '_wrapper', 'class', 'mefx-enabled' );
	$element->add_render_attribute( '_wrapper', 'data-mefx', $config_json );
}
