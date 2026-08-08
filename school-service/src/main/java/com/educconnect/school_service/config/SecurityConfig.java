package com.educconnect.school_service.config;

import com.educconnect.school_service.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:4173"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Auth publique
                .requestMatchers("/api/auth/login",
                                 "/api/auth/register",
                                 "/api/auth/register/init",
                                 "/api/auth/register/verify").permitAll()
                // Lecture publique (landing page + dashboard sans login)
                .requestMatchers(HttpMethod.GET, "/api/schools/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/classrooms/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/accessories/**").permitAll()
                // Swagger
                .requestMatchers("/swagger-ui/**", "/swagger-ui.html",
                                 "/v3/api-docs/**", "/v3/api-docs").permitAll()
                // Endpoints utilisateur explicitement authentifiés
                .requestMatchers(HttpMethod.GET,  "/api/orders/my").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/orders").authenticated()
                .requestMatchers(HttpMethod.GET,  "/api/enrollments/my").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/enrollments").authenticated()
                .requestMatchers(HttpMethod.PUT,  "/api/auth/profile").authenticated()
                .requestMatchers(HttpMethod.PUT,  "/api/auth/change-password").authenticated()
                // Admin uniquement
                .requestMatchers(HttpMethod.POST,   "/api/schools").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT,    "/api/schools/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/schools/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET,    "/api/orders").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT,    "/api/orders/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST,   "/api/accessories").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT,    "/api/accessories/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/accessories/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET,    "/api/enrollments").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT,    "/api/enrollments/**").hasRole("ADMIN")
                // Tout le reste : authentifié
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
