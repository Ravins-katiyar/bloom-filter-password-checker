package com.ravins.bloomfilter.utils;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer{
	@Override
	public void registerStompEndpoints(StompEndpointRegistry registory) {
		System.out.println("Websocket called!!!");
		registory.addEndpoint("/ws");
	}
	@Override 
	public void configureMessageBroker(MessageBrokerRegistry registory) {
		registory.setApplicationDestinationPrefixes("/app");
		registory.enableSimpleBroker("/topic", "/queue");
	}
}
